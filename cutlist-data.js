// Unit 6_3BHK — 19mm Green Gold BWP Plywood Cut-List, Gap Formulas & Zero-Waste Guillotine Nesting Engine
// Works in both Browser (window.CutoutEngine) and Node/VM verification.
(function (root) {
  'use strict';

  const ROOM_META = {
    living: { id: 'living', name: 'Living & Dining', color: '#2b6cb0', badge: 'LIV' },
    kitchen: { id: 'kitchen', name: 'Kitchen & Utility', color: '#c05621', badge: 'KIT' },
    master: { id: 'master', name: 'Master Bedroom', color: '#2f855a', badge: 'MB' },
    bedroom1: { id: 'bedroom1', name: 'Bedroom 1 (Kids)', color: '#6b46c1', badge: 'BR1' },
    bedroom2: { id: 'bedroom2', name: 'Bedroom 2 (Guest)', color: '#2c7a7b', badge: 'BR2' }
  };

  function r1(v) {
    return Math.round(v * 10) / 10;
  }

  function ebTag(endsL, endsW) {
    const total = endsL + endsW;
    if (total === 4) return '4E (All 4)';
    if (total === 0) return '0E (Raw)';
    const parts = [];
    if (endsW === 1) parts.push('Front');
    else if (endsW === 2) parts.push('Front+Back');
    if (endsL === 1) parts.push('Top');
    else if (endsL === 2) parts.push('Top+Bot');
    return `${total}E (${parts.join('+')})`;
  }

  // Generate raw catalog of panels with Parametric Gap & Edge-Banding math
  function buildRawCatalog(opts = {}) {
    const T = Number(opts.boardThick ?? 19);      // Green Gold BWP structural ply thickness (mm)
    const BACK_T = Number(opts.backThick ?? 8);   // Back panel ply thickness (mm)
    const DRW_BTM_T = Number(opts.drwBtmThick ?? 12); // Drawer bottom ply thickness (mm)
    const EB = Number(opts.ebThick ?? 1);         // PVC Edge Banding thickness (mm)
    const SPLIT_OVERSIZE = Boolean(opts.splitOversize ?? false); // Split >2420mm tall panels into Base+Loft for strict 8x4

    const T2 = T * 2;
    const TELESCOPIC_GAP = 26; // 13mm x 2 side clearance for telescopic ball-bearing runner
    const TANDEM_BASE_DED = 75; // Standard Hettich/Blum 13mm metal-side tandem bottom deduction inside ICW
    const TANDEM_BACK_DED = 87; // Standard tandem steel-clipped back panel deduction inside ICW

    const items = [];
    function add(room, mod, label, name, qty, thick, finL, finW, endsL, endsW, gapNote, grainLocked = false, hardware = '') {
      if (SPLIT_OVERSIZE && finL > 2420) {
        const splitAt = (label.includes('DOOR') || label.includes('SCRIBE') || label.includes('VERT')) ? 2110 : (finL > 2600 ? Math.round(finL * 0.65) : 2110);
        const upperH = r1(finL - splitAt);
        add(room, mod, `${label}-B`, `${name} [8x4 Part 1 @ ${splitAt}]`, qty, thick, splitAt, finW, endsL, endsW, `${gapNote} | 8x4 Split (Loft/Bay Joint)`, grainLocked, hardware);
        add(room, mod, `${label}-T`, `${name} [8x4 Part 2]`, qty, thick, upperH, finW, endsL, endsW, `${gapNote} | 8x4 Upper Split`, grainLocked, hardware);
        return;
      }

      const cutL = r1(finL - EB * endsL);
      const cutW = r1(finW - EB * endsW);
      const ebLenPerPiece = r1(endsL * finW + endsW * finL);
      items.push({
        room,
        roomName: ROOM_META[room]?.name || room,
        mod,
        label,
        name,
        qty,
        thick,
        finL: r1(finL),
        finW: r1(finW),
        endsL,
        endsW,
        ebCode: ebTag(endsL, endsW),
        cutL,
        cutW,
        ebLenTotalMm: r1(ebLenPerPiece * qty),
        gapNote,
        grainLocked,
        hardware
      });
    }

    // Helper: Wardrobe / Cabinet Drawer Box on Telescopic Channels
    function addTelescopicDrawer(room, mod, prefix, count, clearBayW, faciaClearDed, faciaH, runnerD, boxH, boxSideLabel) {
      const faciaW = r1(clearBayW - faciaClearDed);
      const boxInnerCross = r1(faciaW - TELESCOPIC_GAP - T2); // ICW(opening) - 26mm channels - 38mm box sides
      const btmW = r1(boxInnerCross + 16); // 8mm dado groove each side
      const btmD = r1(runnerD - 16);

      add(room, mod, `${prefix}-FRT`, `${boxSideLabel} Drawer Facia`, count, `${T}mm`, faciaW, faciaH, 2, 2,
        `Bay ${r1(clearBayW)} - ${faciaClearDed} hinge/pull clear; 4mm V-gap; -2mm EB (4E)`, true, `${runnerD}mm Soft-Close Channel`);
      add(room, mod, `${prefix}-SIDE`, `${boxSideLabel} Drawer Box Sides (L/R)`, count * 2, `${T}mm`, runnerD, boxH, 0, 1,
        `Runner ${runnerD}mm length; top edge -1mm EB`, false);
      add(room, mod, `${prefix}-FB`, `${boxSideLabel} Drawer Inner Back & Sub-Front`, count * 2, `${T}mm`, boxInnerCross, boxH, 0, 1,
        `Clear ${faciaW} - 26mm (13mmx2 channel) - ${T2}mm (2x${T} sides); top -1mm EB`, false);
      add(room, mod, `${prefix}-BTM`, `${boxSideLabel} Drawer Bottom`, count, `${DRW_BTM_T}mm`, btmW, btmD, 0, 0,
        `Inner ${boxInnerCross} + 16mm (8mm dado each side)`, false);
    }

    // Helper: Kitchen 600mm Metal Tandem Bank
    function addKitchenTandemBank(id, W, patFronts, patBackH, runnerD = 600) {
      const mod = `${id} (${W}W Tandem Bank)`;
      const icw = W - T2; // 750->712, 700->662, 575->537
      const sideD = 630;  // 650 total - 20 front
      add(id === 'UT' ? 'kitchen' : 'kitchen', mod, `KIT-${id}-SIDE`, `${id} Carcass Vertical Sides (L/R)`, 2, `${T}mm`, 740, sideD, 0, 1,
        `860 base - 120 plinth = 740 H; Depth 650 - 20 front = 630; front -1mm EB`, false);
      add('kitchen', mod, `KIT-${id}-BTM`, `${id} Carcass Bottom Panel`, 1, `${T}mm`, icw, sideD, 0, 1,
        `ICW = ${W} - ${T2} (2x${T}) = ${icw}; front -1mm EB`, false);
      add('kitchen', mod, `KIT-${id}-RAIL`, `${id} Top Cross Stretchers (Front & Rear)`, 2, `${T}mm`, icw, 100, 0, 1,
        `ICW ${icw}mm span under stone counter; front -1mm EB`, false);
      add('kitchen', mod, `KIT-${id}-BACK`, `${id} Carcass Back Panel`, 1, `${BACK_T}mm`, 730, W - 10, 0, 0,
        `Rabbeted back -5mm/side`, false);

      const tdBaseW = icw - TANDEM_BASE_DED;
      const tdBaseD = runnerD - 24;
      const tdBackW = icw - TANDEM_BACK_DED;
      patFronts.forEach((h, i) => {
        const dNum = i + 1;
        const finF = r1(h - 4);
        add('kitchen', mod, `KIT-${id}-DF${dNum}`, `${id} Drawer #${dNum} Front (${h} pitch)`, 1, `${T}mm`, r1(W - 4), finF, 2, 2,
          `4mm outer gap (W-4, H-4); -2mm each axis for 1mm 4E EB`, true, `${runnerD}mm Metal Tandem`);
        add('kitchen', mod, `KIT-${id}-TD${dNum}-BASE`, `${id} Tandem #${dNum} Base Ply`, 1, `${T}mm`, tdBaseD, tdBaseW, 0, 0,
          `Tandem spec: ICW ${icw} - 75mm = ${tdBaseW}W x (${runnerD}-24)D`, false);
        add('kitchen', mod, `KIT-${id}-TD${dNum}-BK`, `${id} Tandem #${dNum} Back Ply`, 1, `${T}mm`, tdBackW, patBackH[i], 0, 1,
          `Tandem clip spec: ICW ${icw} - 87mm = ${tdBackW}W; top -1mm EB`, false);
      });
    }

    // =========================================================================
    // 1. LIVING & DINING ('living')
    // =========================================================================
    // 1A. DB-HIDDEN (620 x 2560 x 380)
    add('living', 'DB-HIDDEN (620W)', 'LIV-DB-SIDE', 'DB Cabinet Vertical Sides (L/R)', 2, `${T}mm`, 2560, 361, 0, 1, `380 total - 19mm flush door = 361 D; front -1mm EB`);
    add('living', 'DB-HIDDEN (620W)', 'LIV-DB-TB', 'DB Cabinet Top & Bottom', 2, `${T}mm`, 620 - T2, 361, 0, 1, `ICW 620 - ${T2} = ${620 - T2}; front -1mm EB`);
    add('living', 'DB-HIDDEN (620W)', 'LIV-DB-SHF', 'DB Adjustable Interior Shelves', 4, `${T}mm`, 620 - T2 - 1, 330, 0, 1, `ICW - 1mm slip tolerance; 30mm recessed for DB box`);
    add('living', 'DB-HIDDEN (620W)', 'LIV-DB-BACK', 'DB Removable Service Back', 1, `${BACK_T}mm`, 2556, 616, 0, 0, `Service cutout back around electrical DB`);
    add('living', 'DB-HIDDEN (620W)', 'LIV-DB-DOOR', 'DB Fluted Concealment Full Shutter', 1, `${T}mm`, 2556, 616, 2, 2, `620 - 4mm side gap, 2560 - 4mm H gap; 4E 1mm EB`, true, '110° Concealed Hinges + Fluting');

    // 1B. TV-TALL-GLASS (600 x 2560 x 380)
    add('living', 'TV-TALL-GLASS (600W)', 'LIV-GLS-SIDE', 'Tall Display Vertical Sides (L/R)', 2, `${T}mm`, 2560, 360, 0, 1, `380 total - 20mm alum frame = 360 D; front -1mm EB`);
    add('living', 'TV-TALL-GLASS (600W)', 'LIV-GLS-TB', 'Tall Display Top & Bottom', 2, `${T}mm`, 600 - T2, 360, 0, 1, `ICW 600 - ${T2} = ${600 - T2}; front -1mm EB`);
    add('living', 'TV-TALL-GLASS (600W)', 'LIV-GLS-BACK', 'Tall Display Walnut Back Panel', 1, `${BACK_T}mm`, 2556, 596, 0, 0, `4mm perimeter inset + LED channel groove`);

    // 1C. TV-WAVE BACK WALL (2700 x 1960 = 3x 900W modules -> CNC HDHMR Cutout)
    add('living', 'TV-WAVE-WALL (2700W)', 'LIV-WAVE-BASE', 'TV Unit Wavy Wall Sub-Back Panel (HDHMR)', 3, 'HDHMR', 1960, 900, 0, 0, `3 equal 900mm modules across 2700W (HDHMR sub-back)`);
    add('living', 'TV-WAVE-WALL (2700W)', 'LIV-WAVE-CNC', 'TV Unit 3D Wavy CNC Relief Panel (HDHMR)', 3, 'HDHMR', 1960, 900, 2, 2, `3x 900W CNC wavy carved HDHMR; -2mm EB perimeter`, true);

    // 1D. TV-FLOATING CREDENZA (2700W x 380H x 420D) + 4x 600mm Drawers
    add('living', 'TV-FLOATING (2700W)', 'LIV-TV-TOPBOT', 'Floating Credenza Top & Bottom Carcass', 2, `${T}mm`, 2700, 401, 0, 1, `2400 rect + 300 R190 curved right end; 420 - 19 front = 401 D`);
    add('living', 'TV-FLOATING (2700W)', 'LIV-TV-ENDL', 'Floating Credenza Left End Side', 1, `${T}mm`, 401, 380 - T2, 1, 0, `Captive between Top/Bot (${380 - T2}H); front -1mm EB`);
    add('living', 'TV-FLOATING (2700W)', 'LIV-TV-DIV', 'Credenza Internal Bay Vertical Dividers', 4, `${T}mm`, 398, 380 - T2, 1, 0, `4x 600mm drawer bays; Height 380 - ${T2} = ${380 - T2}`);
    add('living', 'TV-FLOATING (2700W)', 'LIV-TV-BACK', 'Credenza Recessed Wall-Mount Back', 1, `${BACK_T}mm`, 2400, 376, 0, 0, `Wall cleat French-mount Zone 0..2400`);
    const tvBayICW = (2400 - 5 * T) / 4; // 581.25 -> 581
    addTelescopicDrawer('living', 'TV-FLOATING (2700W)', 'LIV-TV-DRW', 4, 600, 4, 344, 350, 260, 'TV Credenza');
    // Fix TV internal box cross-width inside 581mm ICW rather than 596mm outer facia
    const tvDrwStartIdx = items.length - 4;
    items[tvDrwStartIdx + 2].finL = r1(tvBayICW - TELESCOPIC_GAP - T2);
    items[tvDrwStartIdx + 2].cutL = items[tvDrwStartIdx + 2].finL;
    items[tvDrwStartIdx + 2].gapNote = `Bay ICW ${r1(tvBayICW)} - 26mm runner - ${T2}mm sides; top -1mm EB`;
    items[tvDrwStartIdx + 3].finL = r1(items[tvDrwStartIdx + 2].finL + 16);
    items[tvDrwStartIdx + 3].cutL = items[tvDrwStartIdx + 3].finL;

    // 1E. POOJA MANDIR P1 (590 W x 2120 H x 580 D)
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-SIDE', 'Mandir Carcass Vertical Sides (L/R)', 2, `${T}mm`, 2120, 561, 0, 1, `580 - 19 gate = 561 D; front -1mm EB`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-HORIZ', 'Mandir Fixed Shelves (Base, Tray, Sanctum, Roof)', 5, `${T}mm`, 590 - T2, 560, 0, 1, `ICW 590 - ${T2} = ${590 - T2}; front -1mm EB`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-CORN', 'Mandir Upper Cornice & Mid Drawer Facia', 1, `${T}mm`, 552, 193, 2, 2, `Upper cornice fascia; 4E 1mm EB`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-SHUT', 'Mandir Lower Mid Concealed Fascia Door', 1, `${T}mm`, 550, 320, 2, 2, `Y=440..760 hinged/draw front; 4E 1mm EB`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-GATE', 'CNC Lotus-Jaali Bi-Fold Mandir Gate Leaves', 4, `${T}mm`, 1056, 136, 2, 2, `552 clear / 4 leaves - 2mm gap = 136W; 4E 1mm EB`, true);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-PRASAD', 'Pull-Out Prasad & Aarti Offering Tray', 1, `${T}mm`, 516, 500, 2, 2, `ICW 552 - 26mm (13x2 telescopic) - 10mm = 516W; 4E`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-SIT-TOP', 'Floor-Supported Pull-Out Sitting Slab Top', 1, `${T}mm`, 520, 516, 2, 2, `Nesting between 19mm floor legs; 4E 1mm EB`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-SIT-LEG', 'Floor-Touching Sitting Table Side Legs (L/R)', 2, `${T}mm`, 520, 420, 2, 1, `Zero-sag load legs touching finished floor`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-SAMAGRI', 'Thin Pull-Out Samagri & Book Tray', 1, `${T}mm`, 480, 464, 2, 2, `Inside 516 sitting legs (516 - 38 - 14 gap = 464W); 4E`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-BOX-SIDE', 'Rolling Bottom Storage Box Sides (L/R)', 2, `${T}mm`, 500, 276, 1, 1, `Bottom roller box under thin tray`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-BOX-FB', 'Rolling Bottom Storage Box Front/Back', 2, `${T}mm`, 464 - T2, 276, 0, 1, `Outer 464 - ${T2} = ${464 - T2}`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-BOX-BTM', 'Rolling Bottom Storage Box Base', 1, `${T}mm`, 500, 464, 0, 1, `Structural base for caster wheels`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-BACK', 'Mandir Structural Back Panel', 1, `${BACK_T}mm`, 2110, 580, 0, 0, `Supports backlit onyx sanctum`);

    // =========================================================================
    // 2. PARALLEL KITCHEN & UTILITY ('kitchen')
    // =========================================================================
    addKitchenTandemBank('T2', 750, [315, 250, 175], [184, 138, 84], 600);
    addKitchenTandemBank('T3', 750, [315, 250, 175], [184, 138, 84], 600);
    addKitchenTandemBank('T4', 700, [315, 250, 175], [184, 138, 84], 600);
    addKitchenTandemBank('T5', 575, [315, 212.5, 212.5], [184, 138, 138], 600);
    addKitchenTandemBank('T6', 575, [315, 250, 175], [184, 138, 84], 600);

    // O1 + A1 Tall Oven + Roller Shutter Tower (780 W x 2140 H)
    add('kitchen', 'O1/A1 Oven Tower (780W)', 'KIT-A1-BASE-SIDE', 'Oven Base Vertical Carcass Sides', 2, `${T}mm`, 740, 630, 0, 1, `740H x 630D under Bosch oven`);
    add('kitchen', 'O1/A1 Oven Tower (780W)', 'KIT-A1-BASE-SHF', 'Oven Base Bottom & Appliance Deck', 2, `${T}mm`, 780 - T2, 630, 0, 1, `ICW ${780 - T2} load deck for oven`);
    add('kitchen', 'O1/A1 Oven Tower (780W)', 'KIT-A1-UP-SIDE', 'Appliance Garage Sides (L/R)', 2, `${T}mm`, 1356, 380, 0, 1, `Y 784..2140 roller tambour housing`);
    add('kitchen', 'O1/A1 Oven Tower (780W)', 'KIT-A1-UP-TB', 'Appliance Garage Top, Base & Shelf', 3, `${T}mm`, 600 - T2, 360, 0, 1, `600W tambour clear ICW ${600 - T2}`);
    add('kitchen', 'O1/A1 Oven Tower (780W)', 'KIT-A1-BACK', 'Oven Tower Full Back Panel', 1, `${BACK_T}mm`, 2130, 770, 0, 0, `Ventilation cutout at O1 rear`);

    // B1 Bottle Pull-Out (300 W) & S1 Sink Base (700 W)
    add('kitchen', 'B1 Bottle Pull-Out (300W)', 'KIT-B1-SIDE', 'Bottle Pull-Out Carcass Sides', 2, `${T}mm`, 740, 630, 0, 1, `Front -1mm EB`);
    add('kitchen', 'B1 Bottle Pull-Out (300W)', 'KIT-B1-BTM', 'Bottle Pull-Out Carcass Bottom', 1, `${T}mm`, 300 - T2, 630, 0, 1, `ICW ${300 - T2} x 630`);
    add('kitchen', 'B1 Bottle Pull-Out (300W)', 'KIT-B1-RAIL', 'Bottle Pull-Out Top Stretchers', 2, `${T}mm`, 300 - T2, 100, 0, 1, `Top ties`);
    add('kitchen', 'B1 Bottle Pull-Out (300W)', 'KIT-B1-SHUTTER-LWR', 'Bottle Pull-Out Lower Drawer Front', 1, `${T}mm`, 520, 296, 2, 2, `300 - 4mm gap = 296W; 4E 1mm EB`, true);
    add('kitchen', 'B1 Bottle Pull-Out (300W)', 'KIT-B1-SHUTTER-UPR', 'Bottle Pull-Out Upper Fascia Front', 1, `${T}mm`, 296, 212, 2, 2, `4mm reveal; 4E 1mm EB`, true);

    add('kitchen', 'S1 Under-Sink (700W)', 'KIT-S1-SIDE', 'Sink Unit Carcass Sides', 2, `${T}mm`, 740, 630, 0, 1, `Waterproof Green Gold BWP; front -1mm EB`);
    add('kitchen', 'S1 Under-Sink (700W)', 'KIT-S1-BTM', 'Sink Unit Bottom Base', 1, `${T}mm`, 700 - T2, 630, 0, 1, `ICW ${700 - T2}`);
    add('kitchen', 'S1 Under-Sink (700W)', 'KIT-S1-RAIL', 'Sink Unit Front/Rear Aluminum-Top Ties', 2, `${T}mm`, 700 - T2, 100, 0, 1, `Supports bowl weight`);
    add('kitchen', 'S1 Under-Sink (700W)', 'KIT-S1-DOORS', 'Sink Cabinet Hinged Doors (L/R)', 2, `${T}mm`, 736, 346, 2, 2, `700/2 - 4 = 346W; 4E 1mm EB`, true);

    // C1 Crockery Display Screen (800 x 2140 x 250)
    add('kitchen', 'C1 Crockery Tower (800W)', 'KIT-C1-SIDE', 'Crockery Tower Vertical Sides', 2, `${T}mm`, 2140, 250, 0, 2, `Both vertical edges visible; 2E 1mm EB`);
    add('kitchen', 'C1 Crockery Tower (800W)', 'KIT-C1-TB', 'Crockery Tower Top & Base', 2, `${T}mm`, 800 - T2, 250, 0, 1, `ICW ${800 - T2}`);
    add('kitchen', 'C1 Crockery Tower (800W)', 'KIT-C1-BACK', 'Crockery Display BWP Back', 1, `${BACK_T}mm`, 2130, 790, 0, 0, `Full-height backing`);

    // Rear Pull-Down Elevator Cabinets P1 (900W) & P2 (600W)
    for (const [id, w] of [['P1', 900], ['P2', 600]]) {
      add('kitchen', `${id} Elevator Cab (${w}W)`, `KIT-${id}-SIDE`, `${id} Carcass Vertical Sides`, 2, `${T}mm`, 786, 360, 0, 1, `380 total - 20 door = 360D`);
      add('kitchen', `${id} Elevator Cab (${w}W)`, `KIT-${id}-TB`, `${id} Carcass Top & Bottom`, 2, `${T}mm`, w - T2, 360, 0, 1, `ICW ${w - T2}`);
      add('kitchen', `${id} Elevator Cab (${w}W)`, `KIT-${id}-BACK`, `${id} BWP Back Panel`, 1, `${BACK_T}mm`, 776, w - 10, 0, 0, `Fixed screw back`);
    }

    // G1 & G2 Handleless Grocery Cabinets (2x 900W) & W1 (750W)
    add('kitchen', 'G1/G2 Grocery (2x 900W)', 'KIT-G-SIDE', 'Grocery Cab Vertical Sides (2 units)', 4, `${T}mm`, 786, 360, 0, 1, `2 units x 2 sides; front -1mm EB`);
    add('kitchen', 'G1/G2 Grocery (2x 900W)', 'KIT-G-TB', 'Grocery Cab Top & Bottom (2 units)', 4, `${T}mm`, 900 - T2, 360, 0, 1, `ICW ${900 - T2}`);
    add('kitchen', 'G1/G2 Grocery (2x 900W)', 'KIT-G-DIV', 'Grocery Central Divider (2 units)', 2, `${T}mm`, 786 - T2, 330, 0, 1, `Clear H ${786 - T2} x 330D`);
    const gShelfW = Math.floor((900 - 3 * T) / 2); // (900 - 57)/2 = 421.5 -> 421
    add('kitchen', 'G1/G2 Grocery (2x 900W)', 'KIT-G-SHF', 'Grocery Pantry Shelves (6 per unit)', 12, `${T}mm`, gShelfW, 330, 0, 1, `Half-bay clear ${(900 - 3 * T) / 2}mm slip-fit; front -1mm EB`);
    add('kitchen', 'G1/G2 Grocery (2x 900W)', 'KIT-G-DOOR', 'Grocery Handleless Doors (Push-to-Open)', 4, `${T}mm`, 782, 446, 2, 2, `900/2 - 4 = 446W; 4E 1mm EB`, true);
    add('kitchen', 'G1/G2 Grocery (2x 900W)', 'KIT-G-BACK', 'Grocery Cab Back Panels', 2, `${BACK_T}mm`, 890, 776, 0, 0, `Concealed wall back`);

    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-SIDE', 'W1 Vertical Sides', 2, `${T}mm`, 786, 360, 0, 1, `Front -1mm EB`);
    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-TB', 'W1 Top & Bottom', 2, `${T}mm`, 750 - T2, 360, 0, 1, `ICW ${750 - T2}`);
    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-SHF', 'W1 Adjustable Shelves', 2, `${T}mm`, 750 - T2 - 1, 330, 0, 1, `ICW - 1mm slip fit`);
    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-DOOR', 'W1 Hinged Shutters (L/R)', 2, `${T}mm`, 782, 371, 2, 2, `750/2 - 4 = 371W; 4E 1mm EB`, true);
    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-BACK', 'W1 Back Panel', 1, `${BACK_T}mm`, 776, 740, 0, 0, `Wall mount back`);

    // Kitchen Upper Deep Lofts (L1: 5x620, L2: 2x715, L3: 1x700) -> 640 H x 580 carcass + 20 door
    for (const [id, qty, w] of [['L1', 5, 620], ['L2', 2, 715], ['L3', 1, 700]]) {
      add('kitchen', `${id} Deep Lofts (${qty}x ${w}W)`, `KIT-${id}-SIDE`, `${id} Loft Sides`, qty * 2, `${T}mm`, 640, 580, 0, 1, `600 total - 20 door = 580D`);
      add('kitchen', `${id} Deep Lofts (${qty}x ${w}W)`, `KIT-${id}-TB`, `${id} Loft Top & Bottom`, qty * 2, `${T}mm`, w - T2, 580, 0, 1, `ICW ${w - T2}`);
      add('kitchen', `${id} Deep Lofts (${qty}x ${w}W)`, `KIT-${id}-DOOR`, `${id} Loft Shutters`, qty, `${T}mm`, 636, w - 4, 2, 2, `${w} - 4mm gap; 4E 1mm EB`, true);
      add('kitchen', `${id} Deep Lofts (${qty}x ${w}W)`, `KIT-${id}-BACK`, `${id} Loft Backs`, qty, `${BACK_T}mm`, w - 10, 630, 0, 0, `Loft back`);
    }

    // Utility Balcony BWP Sink Base (1200W) & Wall Cab (1200W)
    add('kitchen', 'UT-SINK Utility Base (1200W)', 'KIT-UTB-SIDE', 'Utility Sink Carcass Verticals', 3, `${T}mm`, 850, 580, 0, 1, `L/Center/R marine BWP verticals`);
    add('kitchen', 'UT-SINK Utility Base (1200W)', 'KIT-UTB-BTM', 'Utility Sink Carcass Bottom', 1, `${T}mm`, 1200 - T2, 580, 0, 1, `Spans between outer verticals`);
    add('kitchen', 'UT-SINK Utility Base (1200W)', 'KIT-UTB-RAIL', 'Utility Sink Granite Top Stretchers', 2, `${T}mm`, 1200 - T2, 100, 0, 1, `Front/rear rails under granite counter`);
    add('kitchen', 'UT-SINK Utility Base (1200W)', 'KIT-UTB-DOOR', 'Utility Sink Marine BWP Doors', 3, `${T}mm`, 846, 396, 2, 2, `1200/3 - 4 = 396W; 4E 1mm EB`, true);
    add('kitchen', 'UT-WALL Utility Cab (1200W)', 'KIT-UTW-SIDE', 'Utility Wall Cab Verticals', 3, `${T}mm`, 650, 330, 0, 1, `L/Center/R verticals`);
    add('kitchen', 'UT-WALL Utility Cab (1200W)', 'KIT-UTW-TB', 'Utility Wall Cab Top & Bottom', 2, `${T}mm`, 1200 - T2, 330, 0, 1, `ICW ${1200 - T2}`);
    add('kitchen', 'UT-WALL Utility Cab (1200W)', 'KIT-UTW-SHF', 'Utility Wall Cab Shelves', 2, `${T}mm`, 570, 310, 0, 1, `2 bay clear shelves`);
    add('kitchen', 'UT-WALL Utility Cab (1200W)', 'KIT-UTW-DOOR', 'Utility Wall Cab Shutters', 3, `${T}mm`, 646, 396, 2, 2, `1200/3 - 4 = 396W; 4E 1mm EB`, true);
    add('kitchen', 'UT-WALL Utility Cab (1200W)', 'KIT-UTW-BACK', 'Utility Wall Cab Back', 1, `${BACK_T}mm`, 1190, 640, 0, 0, `Marine BWP back`);

    // =========================================================================
    // 3. MASTER BEDROOM ('master')
    // =========================================================================
    // 3A. 4-Bay Full-Height Wardrobe (2850 W x 2650 H x 570 D -> 19mm verticals -> clear bays [758, 758, 758, 481])
    const mbCarcH = 2548.4; // 2650 - 101.6 plinth
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-PLINTH', 'Wardrobe Plinth Box Ribs (Front/Back)', 2, `${T}mm`, 2850, 102, 0, 0, `101.6mm skirting plinth under 4 bays`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-PLINTH-R', 'Wardrobe Plinth Cross Dividers', 5, `${T}mm`, 510, 102, 0, 0, `Aligned under 5 vertical gables`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-VERT', 'Wardrobe Vertical Partition Gables', 5, `${T}mm`, 2548, 550, 0, 1, `550 carcass + 20 door = 570D; front -1mm EB`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-HORIZ-758', 'W1..W3 Horizontal Base/Cap/Loft/Roof', 12, `${T}mm`, 758, 550, 0, 1, `3 bays x 4 panels = 12x; captive 19mm verticals`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-HORIZ-481', 'W4 Narrow Bay Base/Cap/Loft/Roof', 4, `${T}mm`, 481, 550, 0, 1, `2850 - 5*19 - 3*758 = 481mm W4 clear bay`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-SHF-W1', 'W1 Outer Bay Adjustable Shelves', 3, `${T}mm`, 757, 480, 0, 1, `Slip fit -1mm; 480D behind doors`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-SHF-W4', 'W4 Shelves Right of 150 Pocket', 3, `${T}mm`, 312, 480, 0, 1, `481 - 150 pocket - 19 div = 312W`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W4-PKT-DIV', 'W4 Internal Side-Pocket Divider', 1, `${T}mm`, 1450, 520, 0, 1, `Separates 150mm side-entry pocket`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W4-PKT-SHF', 'W4 Side-Pocket Shelves', 2, `${T}mm`, 510, 150, 1, 0, `150mm pocket width`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-BACK-758', 'W1..W3 Bay Back Panels', 3, `${BACK_T}mm`, 2548, 777, 0, 0, `3 bays x 8mm BWP back`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-BACK-481', 'W4 Bay Back Panel', 1, `${BACK_T}mm`, 2548, 500, 0, 0, `W4 bay back`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-7-DOORS', '7 Full-Height Seamless Wardrobe Doors', 7, `${T}mm`, 2544, 403, 2, 2, `2850/7 - 4 = 403.1W; -2mm 4E EB + straighteners`, true);

    // 18 Concealed Drawers (4+5+5 = 14x in 758mm bays, 4x in 481mm W4 bay on 480mm runner)
    addTelescopicDrawer('master', 'MB-C1..C4 Drawers (18x)', 'MB-DRW-LG', 14, 758, 38, 203.2, 480, 152, 'W1-W3 Bay');
    addTelescopicDrawer('master', 'MB-C1..C4 Drawers (18x)', 'MB-DRW-SM', 4, 481, 38, 203.2, 480, 152, 'W4 Bay');

    // 3B. MB-B1 Hydraulic Bed (1930 W x 2050 L)
    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-SIDE', 'Storage Bed Side Aprons (L/R)', 2, `${T}mm`, 2050, 320, 0, 1, `Hydraulic heavy-duty BWP sides`);
    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-HEADFOOT', 'Storage Bed Head & Foot Planks', 2, `${T}mm`, 1892, 320, 0, 1, `1930 - ${T2} = ${1892} captive`);
    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-PART', 'Under-Bed Longitudinal & Cross T-Dividers', 2, `${T}mm`, 2012, 290, 0, 0, `4-quadrant hydraulic support`);
    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-CROSS', 'Under-Bed Cross Partition', 1, `${T}mm`, 1892, 290, 0, 0, `Cross stiffening web`);
    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-DECK', 'Hydraulic Mattress Lifting Deck (Split Pair)', 2, `${T}mm`, 1930, 1025, 2, 2, `Split 2x 1930x1025 for zero-waste 8x4 nesting + strength`);

    // 3C. East Wall 4-In CNC Arch Cladding & Stadium Bed Rest (HDHMR CNC Cutout) + N1 Bedside
    add('master', 'MB-H1/N1 Bed Rest & Wall Arches (HDHMR)', 'MB-H1-ARCH-FRM', '4-In Stadium-Arch Bed Rest CNC HDHMR Frame', 1, 'HDHMR', 2030, 1070, 2, 2, `2030W x 1070H R=500 CNC stadium arch bed rest frame; HDHMR`, true);
    add('master', 'MB-H1/N1 Bed Rest & Wall Arches (HDHMR)', 'MB-N1-PNL1', 'Bedside CNC 4-Arch Cladding Panel (NC-1..4)', 1, 'HDHMR', 2200, 250, 2, 2, `CNC 4x 200x300 arches on HDHMR; 4E 1mm EB`, true);
    add('master', 'MB-H1/N1 Bed Rest & Wall Arches (HDHMR)', 'MB-H1-PNL2', 'Left Bed-Rest CNC Arch Panel (HDHMR)', 1, 'HDHMR', 1230, 676, 2, 2, `CNC 320x480 arch NB-1 on HDHMR; 4E 1mm EB`, true);
    add('master', 'MB-H1/N1 Bed Rest & Wall Arches (HDHMR)', 'MB-H1-PNL3', 'Center Bed-Rest CNC Arch Panel (HDHMR)', 1, 'HDHMR', 1230, 676, 2, 2, `CNC 320x480 arch NB-2 on HDHMR; 4E 1mm EB`, true);
    add('master', 'MB-H1/N1 Bed Rest & Wall Arches (HDHMR)', 'MB-H1-PNL4', 'Right Bed-Rest CNC Arch Panel (HDHMR)', 1, 'HDHMR', 1230, 678, 2, 2, `CNC 320x480 arch NB-3 on HDHMR; 4E 1mm EB`, true);
    add('master', 'MB-N1 Bedside (250W)', 'MB-N1-TB', 'Bedside Table Top & Bottom', 2, `${T}mm`, 400, 250, 2, 1, `Floating 400D x 250W`);
    add('master', 'MB-N1 Bedside (250W)', 'MB-N1-SIDE', 'Bedside Table Vertical Sides', 2, `${T}mm`, 400, 202, 0, 1, `240 - ${T2} = 202`);
    add('master', 'MB-N1 Bedside (250W)', 'MB-N1-DRW', 'Bedside Drawer Front (246 x 218)', 1, `${T}mm`, 246, 218, 2, 2, `4mm reveal; 4E 1mm EB`, true);

    // 3D. M1 Pink Merino Floating Dresser (900W = 600 Mirror + 300 Glass)
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-TB', 'Dresser Knee-Height Drawer Top & Bottom', 2, `${T}mm`, 900, 400, 2, 1, `600 AFF knee clear`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-SIDE', 'Dresser Drawer Carcass Sides', 2, `${T}mm`, 380, 102, 0, 1, `140 - ${T2} = 102`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-DRW-FRT', 'Full-Width Floating Dresser Drawer Front', 1, `${T}mm`, 894, 134, 2, 2, `900 - 6mm reveal; 4E 1mm EB`, true);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-DRW-BOX', 'Dresser Drawer Box Inner F/B + Sides', 2, `${T}mm`, 798, 86, 0, 1, `862 - 26mm runner - ${T2} = 798`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-DRW-SD', 'Dresser Drawer Box Sides', 2, `${T}mm`, 320, 86, 0, 1, `350mm undermount runner`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-DRW-BTM', 'Dresser Drawer Bottom', 1, `${DRW_BTM_T}mm`, 814, 304, 0, 0, `Grooved 8mm base`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1A-SIDE', 'Mirror Cab Sides (600W x 200D)', 2, `${T}mm`, 1810, 199, 0, 1, `Y 740..2550 = 1810H`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1A-SHF', 'Mirror Cab Shelves (7x)', 7, `${T}mm`, 562, 169, 0, 1, `600 - ${T2} = 562 ICW`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1A-DOOR', 'Mirror Backing Curved-Corner Door', 1, `${T}mm`, 1808, 562, 2, 2, `R48 radius door holding 6mm mirror`, true);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1B-SIDE', 'Side Glass Tower Sides (300W x 400D)', 2, `${T}mm`, 1810, 399, 0, 1, `400D pink merino tower`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1B-TB', 'Side Glass Tower Top & Bottom', 2, `${T}mm`, 399, 262, 1, 0, `300 - ${T2} = 262 ICW`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1-BACK', 'Dresser Full Back Panels (600 + 300)', 1, `${BACK_T}mm`, 1800, 890, 0, 0, `Mounted to East wall`);

    // =========================================================================
    // 4. BEDROOM 1 — KIDS ROOM ('bedroom1')
    // =========================================================================
    const br1Icw = 880 - T2; // 842 mm clear bay
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-PLINTH', 'Wardrobe Plinth Front/Back + Cross Ribs', 2, `${T}mm`, 880, 102, 0, 0, `101.6 skirting plinth`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-VERT', 'Wardrobe Full-Height Sides (L/R)', 2, `${T}mm`, 2708, 610, 0, 1, `2810 - 101.6 plinth = 2708.4H; front -1mm EB`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-HORIZ', 'Wardrobe Base, Drw Cap, Loft Shelf & Roof', 4, `${T}mm`, br1Icw, 590, 0, 1, `880 - ${T2} = ${br1Icw}; front -1mm EB`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-SHF', 'Wardrobe Storage Shelves (Above Drawers)', 3, `${T}mm`, br1Icw - 1, 500, 0, 1, `ICW - 1mm slip fit; front -1mm EB`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-SCRIBE', 'Murphy Gap + West Margin Scribe Fillers (65W + 15W)', 1, `${T}mm`, 2810, 65, 2, 2, `Seals hinge clearance beside Murphy unit`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-BACK', 'Wardrobe Back Panel', 1, `${BACK_T}mm`, 2708, 872, 0, 0, `Full height BWP back`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-DOOR', 'Lower Wardrobe Hinged Doors (L/R)', 2, `${T}mm`, 1990, 436, 2, 2, `880/2 - 4 = 436W; 4E 1mm EB`, true);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-LDOOR', 'Upper 700mm Loft Hinged Doors (L/R)', 2, `${T}mm`, 696, 436, 2, 2, `700 loft shutters; 4E 1mm EB`, true);
    addTelescopicDrawer('bedroom1', 'BR1-C1 Drawers (4x)', 'BR1-DRW', 4, br1Icw, 40, 203.2, 508, 152, 'BR1 Wardrobe');

    // BR1 Murphy Wall-Bed Cabinet (1500W x 2810H x 740D)
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-SIDE', 'Murphy Tower Vertical Sides (L/R)', 2, `${T}mm`, 2810, 740, 0, 1, `Deep 740D housing for folded bed + cushion`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-ROOF-SHF', 'Murphy Top Roof & Loft Bottom Deck', 2, `${T}mm`, 1462, 740, 0, 1, `1500 - ${T2} = 1462`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-BACK', 'Murphy Structural Back (2x2 Jointed)', 4, `${T}mm`, 1405, Math.round((1500 - T2) / 2), 0, 0, `1462x2810 split 2x2 so all parts fit 1220mm sheet width`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-FASCIA', 'Murphy Flush Folding Fascia (2-Pc Biscuit Join)', 2, `${T}mm`, 1950, 649, 2, 2, `1300W split into 2x 649mm flush joined on steel frame; 4E`, true);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-COT-SD', 'Murphy Cot Frame Long Rails (L/R)', 2, `${T}mm`, 1950, 290, 0, 1, `Heavy frame housing mattress`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-COT-FB', 'Murphy Cot Frame Head/Foot + Deck', 2, `${T}mm`, 1262, 290, 0, 1, `1300 - ${T2} = 1262`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-LOFT-DR', 'Murphy Upper 4 Loft Shutters', 4, `${T}mm`, 696, 371, 2, 2, `1500/4 - 4 = 371W; 4E 1mm EB`, true);

    // BR1 East Wall: Mirror Cab (875W), Bay Window Seat (1800W), Study Desk & Upper (875W), Loft Bridge (3550W)
    add('bedroom1', 'BR1-M Mirror Cab (875W)', 'BR1-M-SIDE', 'Mirror Tower Vertical Sides', 2, `${T}mm`, 2092, 400, 0, 1, `Front -1mm EB`);
    add('bedroom1', 'BR1-M Mirror Cab (875W)', 'BR1-M-SHF', 'Mirror Tower Storage Shelves (7x)', 7, `${T}mm`, 875 - T2, 370, 0, 1, `ICW ${875 - T2}`);
    add('bedroom1', 'BR1-M Mirror Cab (875W)', 'BR1-M-DOOR', 'Hidden-Mirror Hinged Door Leaf', 1, `${T}mm`, 1960, 833, 2, 2, `Mounts 6mm safety mirror on inside face`, true);
    add('bedroom1', 'BR1-M Mirror Cab (875W)', 'BR1-M-BACK', 'Mirror Tower Back', 1, `${BACK_T}mm`, 2092, 867, 0, 0, `Wall mount back`);

    add('bedroom1', 'BR1-S Window Seat (1800W)', 'BR1-S-TOP', 'Bay Window Seat Bench Top', 1, `${T}mm`, 1800, 500, 2, 1, `450 H incl. cushion; front & ends EB`);
    add('bedroom1', 'BR1-S Window Seat (1800W)', 'BR1-S-VERT', 'Bay Seat End Sides & Center Divider', 3, `${T}mm`, 499, 332, 0, 1, `Supports bench & 2 drawers`);
    add('bedroom1', 'BR1-S Window Seat (1800W)', 'BR1-S-PLINTH', 'Bay Seat Recessed Plinth', 2, `${T}mm`, 1800, 80, 0, 0, `80mm base`);
    addTelescopicDrawer('bedroom1', 'BR1-S Window Seat (1800W)', 'BR1-SD', 2, 872, 2, 290, 400, 239, 'Window Seat');

    add('bedroom1', 'BR1-T/TG Study (875W)', 'BR1-T-TOP', 'Study Desk Working Top', 1, `${T}mm`, 875, 550, 2, 2, `Doubled-edge or 19mm BWP top; 4E`, true);
    add('bedroom1', 'BR1-T/TG Study (875W)', 'BR1-T-LEG', 'Study Desk South End Gable', 1, `${T}mm`, 725, 550, 0, 2, `Floor-touching end gable`);
    add('bedroom1', 'BR1-T/TG Study (875W)', 'BR1-TG-SIDE', 'Upper Study Storage Sides', 2, `${T}mm`, 842, 400, 0, 1, `Front -1mm EB`);
    add('bedroom1', 'BR1-T/TG Study (875W)', 'BR1-TG-SHF', 'Upper Study Shelves', 4, `${T}mm`, 875 - T2, 380, 0, 1, `ICW ${875 - T2}`);
    add('bedroom1', 'BR1-T/TG Study (875W)', 'BR1-TG-BACK', 'Upper Study Back', 1, `${BACK_T}mm`, 867, 834, 0, 0, `Wall back`);

    add('bedroom1', 'BR1-O Window Loft Bridge (3550W)', 'BR1-O-TB', 'Loft Bridge Top & Bottom (Split Pairs)', 4, `${T}mm`, 1775, 400, 0, 1, `3550 split as 2x1775 for clean 8x4 sheet cut`);
    add('bedroom1', 'BR1-O Window Loft Bridge (3550W)', 'BR1-O-DIV', 'Loft Bridge Vertical Dividers', 6, `${T}mm`, 662, 400, 0, 1, `5 equal 710mm bays`);
    add('bedroom1', 'BR1-O Window Loft Bridge (3550W)', 'BR1-O-DOOR', 'Loft Bridge Hinged Shutters (5x)', 5, `${T}mm`, 706, 696, 2, 2, `710 - 4mm reveal; 4E 1mm EB`, true);

    // =========================================================================
    // 5. BEDROOM 2 — GUEST ROOM ('bedroom2')
    // =========================================================================
    // 3-Bay Wardrobe 2220W + 80mm Scribe = 2300W x 2690H (2385 doors + 305 loft internal)
    const br2Bay = r1((2220 - 4 * T) / 3); // 714.7 mm
    const br2PocketRightW = r1(br2Bay - 150 - T); // ~545.7 mm
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-PLINTH', 'Wardrobe Plinth Base Front/Back', 2, `${T}mm`, 2220, 102, 0, 0, `101.6 skirting plinth`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-VERT', 'Full Vertical Carcass Partitions', 3, `${T}mm`, 2588, 610, 0, 1, `Right + 2 internal verticals; front -1mm EB`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-END-L', 'Pocket-Side Lower & Upper End Gables', 1, `${T}mm`, 998, 610, 0, 1, `Below Used-Clothes side door`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-END-UP', 'Pocket-Side Upper Loft End Gable', 1, `${T}mm`, 341, 610, 0, 1, `Above Used-Clothes side door`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-HORIZ', 'Bay Horizontal Base, Drw Cap, Loft & Roof', 12, `${T}mm`, br2Bay, 592, 0, 1, `3 bays x 4 levels; clear bay ${br2Bay}mm`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-SHF-C3', 'Right Bay W3 Adjustable Shelves', 3, `${T}mm`, br2Bay - 1, 500, 0, 1, `Slip fit -1mm`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-SHF-PKT', 'W1 Shelves Adjacent to U-Pocket', 3, `${T}mm`, br2PocketRightW - 1, 500, 0, 1, `Clear next to 150mm pocket`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-BACK', 'Wardrobe 3-Bay BWP Back Panels', 3, `${BACK_T}mm`, 2588, 733, 0, 0, `3 bays back`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-D-DOORS', 'Wardrobe Full Doors (6x)', 6, `${T}mm`, 2584, 366, 2, 2, `2220/6 - 4 = 366W; 4E 1mm EB`, true);
    add('bedroom2', 'BR2-U/F Pocket & Scribe', 'BR2-U-DIV', 'Used-Clothes Pocket Internal Divider', 1, `${T}mm`, 1400, 565, 0, 1, `Above drawer cap Y=966..2366`);
    add('bedroom2', 'BR2-U/F Pocket & Scribe', 'BR2-U-DOOR', 'Flush Side-Opening Pocket Shutter', 1, `${T}mm`, 1250, 550, 2, 2, `Entrance-facing pocket door; 4E 1mm EB`, true);
    add('bedroom2', 'BR2-U/F Pocket & Scribe', 'BR2-F-SCRIBE', 'West Wall-Gap Scribe Filler (80W)', 1, `${T}mm`, 2690, 80, 2, 2, `Closes 2220 -> 2300mm wall gap`, true);
    addTelescopicDrawer('bedroom2', 'BR2-C1..C3 Drawers (13x)', 'BR2-DRW', 13, br2Bay, 40, 203.2, 508, 152, 'BR2 Wardrobe');

    // BR2 Storage Bed (1630W x 2100L), Arch Headboard & Floating Bedside
    add('bedroom2', 'BR2-B Storage Bed (1630W)', 'BR2-B-SIDE', 'Storage Bed Side Aprons', 2, `${T}mm`, 2100, 300, 0, 1, `19mm BWP side box`);
    add('bedroom2', 'BR2-B Storage Bed (1630W)', 'BR2-B-HEADFOOT', 'Storage Bed Head & Foot Planks', 2, `${T}mm`, 1630 - T2, 300, 0, 1, `1630 - ${T2} captive`);
    add('bedroom2', 'BR2-B Storage Bed (1630W)', 'BR2-B-PART', 'Under-Bed Center Partition', 1, `${T}mm`, 2062, 285, 0, 0, `Center load web`);
    add('bedroom2', 'BR2-B Storage Bed (1630W)', 'BR2-B-DECK', 'Hydraulic Mattress Deck (Split Pair)', 2, `${T}mm`, 1630, 1050, 2, 2, `2x 1630x1050 split deck`);
    add('bedroom2', 'BR2-HB Arch Headboard', 'BR2-HB-ARCH-HALF', 'Rounded Arch CNC Base Panels (Left/Right Half)', 2, `${T}mm`, 2400, 915, 2, 2, `Joins cleanly into 1830W x 2400H arch on 8x4!`);
    add('bedroom2', 'BR2-N Bedside (360W)', 'BR2-N-TOP', 'Floating Bedside Oak Top & Base', 2, `${T}mm`, 380, 360, 2, 2, `Floating cube clearing wardrobe drawers`, true);
    add('bedroom2', 'BR2-N Bedside (360W)', 'BR2-N-SIDE', 'Floating Bedside Box Sides & Front', 4, `${T}mm`, 360, 152, 0, 1, `2 sides + 2 F/B`);

    return items;
  }

  // =========================================================================
  // ZERO-WASTE 2D GUILLOTINE SHEET NESTING OPTIMIZER
  // Tests multiple piece orderings & split rules, picks minimum sheet count & minimum waste!
  // =========================================================================
  function expandPiecesForPacking(catalogItems, thickFilter, options = {}) {
    const { allowAllRotate = false } = options;
    const pieces = [];
    for (const item of catalogItems) {
      if (item.thick !== thickFilter) continue;
      for (let q = 1; q <= item.qty; q++) {
        // Ensure L >= W as canonical orientation before placing
        const rawA = Math.max(item.cutL, item.cutW);
        const rawB = Math.min(item.cutL, item.cutW);
        pieces.push({
          uid: item.qty > 1 ? `${item.label}#${q}` : item.label,
          baseLabel: item.label,
          room: item.room,
          roomName: item.roomName,
          mod: item.mod,
          name: item.name,
          thick: item.thick,
          w: rawA,
          h: rawB,
          origL: item.cutL,
          origW: item.cutW,
          ebCode: item.ebCode,
          canRotate: allowAllRotate ? true : !item.grainLocked,
          item
        });
      }
    }
    return pieces;
  }

  function tryPackSingleBinList(piecesOrder, sheetW, sheetH, kerf, splitRule) {
    const sheets = [];
    const oversized = [];

    function newSheet() {
      const s = {
        index: sheets.length + 1,
        width: sheetW,
        height: sheetH,
        placements: [],
        freeRects: [{ x: 0, y: 0, w: sheetW, h: sheetH }],
        usedArea: 0
      };
      sheets.push(s);
      return s;
    }

    function splitFreeRect(rect, pw, ph, k) {
      // Occupied box is [rect.x, rect.y, pw, ph]; reserve kerf on right & bottom where needed
      const rw = rect.w - pw - k;
      const bh = rect.h - ph - k;
      const out = [];
      let splitHoriz;
      if (splitRule === 'shorter') {
        splitHoriz = rect.w >= rect.h ? false : true;
      } else {
        // Longer leftover area split
        const horizMax = Math.max(rect.w * Math.max(0, bh), Math.max(0, rw) * ph);
        const vertMax = Math.max(Math.max(0, rw) * rect.h, pw * Math.max(0, bh));
        splitHoriz = horizMax >= vertMax;
      }
      if (splitHoriz) {
        if (rw > 5 && ph > 5) out.push({ x: rect.x + pw + k, y: rect.y, w: rw, h: ph });
        if (bh > 5) out.push({ x: rect.x, y: rect.y + ph + k, w: rect.w, h: bh });
      } else {
        if (rw > 5) out.push({ x: rect.x + pw + k, y: rect.y, w: rw, h: rect.h });
        if (bh > 5 && pw > 5) out.push({ x: rect.x, y: rect.y + ph + k, w: pw, h: bh });
      }
      return out;
    }

    for (const p of piecesOrder) {
      const fitsNormal = p.w <= sheetW && p.h <= sheetH;
      const fitsRot = p.canRotate && p.h <= sheetW && p.w <= sheetH;
      if (!fitsNormal && !fitsRot) {
        oversized.push(p);
        continue;
      }

      let best = null;
      for (const sh of sheets) {
        for (let ri = 0; ri < sh.freeRects.length; ri++) {
          const r = sh.freeRects[ri];
          if (p.w <= r.w && p.h <= r.h) {
            const score = (r.w * r.h) - (p.w * p.h);
            const shortFit = Math.min(r.w - p.w, r.h - p.h);
            if (!best || score < best.score || (score === best.score && shortFit < best.shortFit)) {
              best = { sh, ri, r, pw: p.w, ph: p.h, rotated: false, score, shortFit };
            }
          }
          if (p.canRotate && p.w !== p.h && p.h <= r.w && p.w <= r.h) {
            const score = (r.w * r.h) - (p.w * p.h);
            const shortFit = Math.min(r.w - p.h, r.h - p.w);
            if (!best || score < best.score || (score === best.score && shortFit < best.shortFit)) {
              best = { sh, ri, r, pw: p.h, ph: p.w, rotated: true, score, shortFit };
            }
          }
        }
        if (best && best.sh === sh && best.shortFit <= kerf) break; // Excellent fit on existing sheet
      }

      if (!best) {
        const sh = newSheet();
        const r = sh.freeRects[0];
        const useRot = !fitsNormal && fitsRot;
        best = { sh, ri: 0, r, pw: useRot ? p.h : p.w, ph: useRot ? p.w : p.h, rotated: useRot };
      }

      const { sh, ri, r, pw, ph, rotated } = best;
      sh.placements.push({
        uid: p.uid,
        baseLabel: p.baseLabel,
        room: p.room,
        roomName: p.roomName,
        mod: p.mod,
        name: p.name,
        x: r.x,
        y: r.y,
        w: pw,
        h: ph,
        rotated,
        ebCode: p.ebCode,
        item: p.item
      });
      sh.usedArea += pw * ph;
      sh.freeRects.splice(ri, 1, ...splitFreeRect(r, pw, ph, kerf));
      // Sort free rects small-to-large for faster best-fit discovery
      sh.freeRects.sort((a, b) => (a.w * a.h) - (b.w * b.h));
    }

    const totalSheetArea = sheets.length * sheetW * sheetH;
    const totalUsedArea = sheets.reduce((s, sh) => s + sh.usedArea, 0);
    return {
      sheets,
      oversized,
      sheetCount: sheets.length,
      usedArea: totalUsedArea,
      totalArea: totalSheetArea,
      wastePct: totalSheetArea > 0 ? ((totalSheetArea - totalUsedArea) / totalSheetArea) * 100 : 0
    };
  }

  function optimizePacking(pieces, sheetW, sheetH, kerf = 4) {
    if (!pieces.length) {
      return { sheets: [], oversized: [], sheetCount: 0, usedArea: 0, totalArea: 0, wastePct: 0, sheetW, sheetH };
    }
    const sorters = [
      (a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || (b.w * b.h) - (a.w * a.h),
      (a, b) => (b.w * b.h) - (a.w * a.h) || Math.max(b.w, b.h) - Math.max(a.w, a.h),
      (a, b) => b.h - a.h || b.w - a.w,
      (a, b) => (b.w + b.h) - (a.w + a.h)
    ];
    let bestResult = null;
    for (const sortFn of sorters) {
      const sorted = [...pieces].sort(sortFn);
      for (const splitRule of ['maxarea', 'shorter']) {
        const res = tryPackSingleBinList(sorted, sheetW, sheetH, kerf, splitRule);
        if (
          !bestResult ||
          res.sheetCount < bestResult.sheetCount ||
          (res.sheetCount === bestResult.sheetCount && res.wastePct < bestResult.wastePct)
        ) {
          bestResult = res;
        }
      }
    }
    bestResult.sheetW = sheetW;
    bestResult.sheetH = sheetH;
    bestResult.kerf = kerf;
    return bestResult;
  }

  // Optimal shop packing: supports 'mixed' (8x4 standard + 10x4 ONLY for >sheet8H tall panels), 'strict8x4', or 'jumbo10x4'
  function optimizeSheetsByThickness(catalogItems, thickFilter, config = {}) {
    const kerf = Number(config.kerf ?? 4);
    const trim = Number(config.trim ?? 10); // total trimmed from raw 2440/1220 (5mm/side)
    const sheetMode = config.sheetMode || 'mixed'; // 'mixed' | 'strict8x4' | 'jumbo10x4'
    const allowAllRotate = Boolean(config.allowAllRotate ?? false);

    const w8 = 2440 - trim, h8 = 1220 - trim;
    const w10 = 3050 - trim, h10 = 1220 - trim;

    const allPieces = expandPiecesForPacking(catalogItems, thickFilter, { allowAllRotate });

    if (sheetMode === 'jumbo10x4') {
      const pack10 = optimizePacking(allPieces, w10, h10, kerf);
      pack10.sheets.forEach((s, i) => { s.grade = '10x4 ft Jumbo (3050x1220)'; s.globalNo = i + 1; });
      return { pack8: { sheets: [], sheetCount: 0, oversized: [] }, pack10, allSheets: pack10.sheets, sheetCount8: 0, sheetCount10: pack10.sheetCount, totalSheets: pack10.sheetCount, wastePct: pack10.wastePct };
    }

    if (sheetMode === 'strict8x4') {
      const pack8 = optimizePacking(allPieces, w8, h8, kerf);
      pack8.sheets.forEach((s, i) => { s.grade = '8x4 ft Std (2440x1220)'; s.globalNo = i + 1; });
      return { pack8, pack10: { sheets: [], sheetCount: 0, oversized: [] }, allSheets: pack8.sheets, sheetCount8: pack8.sheetCount, sheetCount10: 0, totalSheets: pack8.sheetCount, wastePct: pack8.wastePct, oversized: pack8.oversized };
    }

    // 'mixed' mode: place >w8 tall pieces on 10x4 Jumbo sheets, THEN nest any small offcut-friendly pieces onto remaining 10x4 free area first?
    // Even simpler & reliable: pack all pieces >w8 onto 10x4 sheets; wait — ALSO see if filling leftover 10x4 space reduces 8x4 sheet count!
    const tallPieces = allPieces.filter(p => (p.w > w8 || p.h > h8) && !(p.canRotate && p.h <= w8 && p.w <= h8));
    const stdPieces = allPieces.filter(p => !tallPieces.includes(p));

    const pack10 = optimizePacking(tallPieces, w10, h10, kerf);
    // Use leftover space on those exact 10x4 sheets for remaining small pieces so zero 10x4 ply is wasted!
    const remainingStd = [...stdPieces].sort((a, b) => (b.w * b.h) - (a.w * a.h));
    const placedInto10 = new Set();
    if (pack10.sheets.length > 0) {
      for (const p of remainingStd) {
        for (const sh of pack10.sheets) {
          let hit = null;
          for (let ri = 0; ri < sh.freeRects.length; ri++) {
            const r = sh.freeRects[ri];
            if (p.w <= r.w && p.h <= r.h) {
              const score = (r.w * r.h) - (p.w * p.h);
              if (!hit || score < hit.score) hit = { ri, r, pw: p.w, ph: p.h, rot: false, score };
            }
            if (p.canRotate && p.w !== p.h && p.h <= r.w && p.w <= r.h) {
              const score = (r.w * r.h) - (p.w * p.h);
              if (!hit || score < hit.score) hit = { ri, r, pw: p.h, ph: p.w, rot: true, score };
            }
          }
          if (hit) {
            sh.placements.push({
              uid: p.uid, baseLabel: p.baseLabel, room: p.room, roomName: p.roomName, mod: p.mod, name: p.name,
              x: hit.r.x, y: hit.r.y, w: hit.pw, h: hit.ph, rotated: hit.rot, ebCode: p.ebCode, item: p.item
            });
            sh.usedArea += hit.pw * hit.ph;
            const rw = hit.r.w - hit.pw - kerf, bh = hit.r.h - hit.ph - kerf;
            const rep = [];
            if (rw > 5 && hit.ph > 5) rep.push({ x: hit.r.x + hit.pw + kerf, y: hit.r.y, w: rw, h: hit.ph });
            if (bh > 5) rep.push({ x: hit.r.x, y: hit.r.y + hit.ph + kerf, w: hit.r.w, h: bh });
            sh.freeRects.splice(hit.ri, 1, ...rep);
            sh.freeRects.sort((a, b) => (a.w * a.h) - (b.w * b.h));
            placedInto10.add(p);
            break;
          }
        }
      }
    }

    const leftFor8 = stdPieces.filter(p => !placedInto10.has(p));
    const pack8 = optimizePacking(leftFor8, w8, h8, kerf);

    pack10.sheets.forEach((s, i) => { s.grade = '10x4 ft Jumbo (3050x1220)'; s.globalNo = i + 1; });
    pack8.sheets.forEach((s, i) => { s.grade = '8x4 ft Std (2440x1220)'; s.globalNo = pack10.sheetCount + i + 1; });

    const allSheets = [...pack10.sheets, ...pack8.sheets];
    const totalArea = pack10.totalArea + pack8.totalArea;
    const usedArea = pack10.sheets.reduce((a, s) => a + s.usedArea, 0) + pack8.usedArea;

    return {
      pack8,
      pack10,
      allSheets,
      sheetCount8: pack8.sheetCount,
      sheetCount10: pack10.sheetCount,
      totalSheets: pack8.sheetCount + pack10.sheetCount,
      wastePct: totalArea > 0 ? ((totalArea - usedArea) / totalArea) * 100 : 0,
      oversized: [...(pack10.oversized || []), ...(pack8.oversized || [])]
    };
  }

  function computeProjectCutPlan(options = {}) {
    const T = Number(options.boardThick ?? 19);
    const BACK_T = Number(options.backThick ?? 8);
    const DRW_BTM_T = Number(options.drwBtmThick ?? 12);
    const roomFilter = options.room || 'all';
    const scope = options.scope || 'pooled'; // 'pooled' | 'per-room'
    const catalogAll = buildRawCatalog(options);
    const catalog = roomFilter === 'all' ? catalogAll : catalogAll.filter(c => c.room === roomFilter);

    const packs = {};
    for (const th of [`${T}mm`, 'HDHMR', `${DRW_BTM_T}mm`, `${BACK_T}mm`]) {
      if (scope === 'per-room' && roomFilter === 'all') {
        const roomKeys = Object.keys(ROOM_META);
        const combinedSheets = [];
        let c8 = 0, c10 = 0, totalA = 0, usedA = 0, over = [];
        for (const rk of roomKeys) {
          const rItems = catalog.filter(i => i.room === rk);
          const rPack = optimizeSheetsByThickness(rItems, th, options);
          c8 += rPack.sheetCount8;
          c10 += rPack.sheetCount10;
          rPack.allSheets.forEach(s => {
            s.roomScope = ROOM_META[rk].name;
            s.globalNo = combinedSheets.length + 1;
            combinedSheets.push(s);
            totalA += s.width * s.height;
            usedA += s.usedArea;
          });
          over.push(...(rPack.oversized || []));
        }
        packs[th] = {
          allSheets: combinedSheets,
          sheetCount8: c8,
          sheetCount10: c10,
          totalSheets: c8 + c10,
          wastePct: totalA > 0 ? ((totalA - usedA) / totalA) * 100 : 0,
          oversized: over
        };
      } else {
        packs[th] = optimizeSheetsByThickness(catalog, th, options);
      }
    }

    // Attach assigned sheet IDs to each catalog item
    const labelToSheets = new Map();
    for (const pack of Object.values(packs)) {
      for (const sh of pack.allSheets) {
        for (const pl of sh.placements) {
          if (!labelToSheets.has(pl.baseLabel)) labelToSheets.set(pl.baseLabel, new Set());
          labelToSheets.get(pl.baseLabel).add(`S${sh.globalNo}`);
        }
      }
    }
    catalog.forEach(item => {
      item.sheetRefs = labelToSheets.has(item.label) ? [...labelToSheets.get(item.label)] : ['Oversize/Split'];
    });

    // Summarize Edge Banding & Per-Room Metrics
    const totalEbMm = catalog.reduce((sum, i) => sum + i.ebLenTotalMm, 0);
    const totalPieces = catalog.reduce((sum, i) => sum + i.qty, 0);

    const byRoom = {};
    for (const rk of Object.keys(ROOM_META)) {
      const rItems = catalogAll.filter(i => i.room === rk);
      const rEbMm = rItems.reduce((s, i) => s + i.ebLenTotalMm, 0);
      const rPack19 = optimizeSheetsByThickness(rItems, `${T}mm`, options);
      const rPackHdmr = optimizeSheetsByThickness(rItems, 'HDHMR', options);
      const rPack12 = optimizeSheetsByThickness(rItems, `${DRW_BTM_T}mm`, options);
      const rPack8 = optimizeSheetsByThickness(rItems, `${BACK_T}mm`, options);
      byRoom[rk] = {
        meta: ROOM_META[rk],
        items: rItems,
        piecesCount: rItems.reduce((s, i) => s + i.qty, 0),
        ebMetres: r1(rEbMm / 1000),
        sheets19: rPack19.totalSheets,
        sheets19_8: rPack19.sheetCount8,
        sheets19_10: rPack19.sheetCount10,
        waste19Pct: r1(rPack19.wastePct),
        sheetsHdmr: rPackHdmr.totalSheets,
        sheets12: rPack12.totalSheets,
        sheets8: rPack8.totalSheets
      };
    }

    return {
      ROOM_META,
      options: { T, BACK_T, DRW_BTM_T, ebThick: Number(options.ebThick ?? 1), kerf: Number(options.kerf ?? 4), trim: Number(options.trim ?? 10) },
      catalog,
      packs,
      byRoom,
      totalPieces,
      totalEbMetres: r1(totalEbMm / 1000)
    };
  }

  root.CutoutEngine = {
    ROOM_META,
    buildRawCatalog,
    optimizePacking,
    optimizeSheetsByThickness,
    computeProjectCutPlan
  };
})(typeof window !== 'undefined' ? window : globalThis);
