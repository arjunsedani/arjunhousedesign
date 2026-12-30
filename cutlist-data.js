// Unit 6_3BHK — 19mm Green Gold BWP Plywood Cut-List, Gap Formulas & Zero-Waste Guillotine Nesting Engine
// Works in both Browser (window.CutoutEngine) and Node/VM verification.
(function (root) {
  'use strict';

  const ROOM_META = {
    living: { id: 'living', name: 'Living (TV & Mandir)', color: '#2b6cb0', badge: 'LIV' },
    kitchen: { id: 'kitchen', name: 'Kitchen', color: '#c05621', badge: 'KIT' },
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
      add('kitchen', mod, `KIT-${id}-SIDE`, `${id} Carcass Vertical Sides (L/R)`, 2, `${T}mm`, 740, sideD, 0, 1,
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
    // 1. LIVING — TV UNIT & POOJA MANDIR ('living')
    // =========================================================================
    // 1A. DB-HIDDEN (870 x 2560 x 340 behind 1050 MD Door Swing — Cream Micro-Fluted Merino 22261 Ecru)
    add('living', 'DB-HIDDEN (870W)', 'LIV-DB-SIDE', 'DB Cabinet Vertical Sides (L/R)', 2, `${T}mm`, 2560, 321, 0, 1, `340 total - 19mm flush door = 321 D; seamless w/ upper tinted glass; front -1mm EB`);
    add('living', 'DB-HIDDEN (870W)', 'LIV-DB-TB', 'DB Cabinet Top & Bottom', 2, `${T}mm`, 870 - T2, 321, 0, 1, `ICW 870 - ${T2} = ${870 - T2}; front -1mm EB`);
    add('living', 'DB-HIDDEN (870W)', 'LIV-DB-SHF', 'DB Adjustable Interior Shelves', 4, `${T}mm`, 870 - T2 - 1, 290, 0, 1, `ICW - 1mm slip tolerance; recessed for DB box`);
    add('living', 'DB-HIDDEN (870W)', 'LIV-DB-BACK', 'DB Removable Service Back', 1, `${BACK_T}mm`, 2556, 866, 0, 0, `Service cutout back around electrical DB`);
    add('living', 'DB-HIDDEN (870W)', 'LIV-DB-DOOR', 'DB Cream Micro-Fluted Merino 22261 Ecru Shutters (L/R)', 2, `${T}mm`, 2556, 431, 2, 2, `870/2 - 4mm gap = 431W twin shutters behind 1050 MD; 4E 1mm EB`, true, '110° Concealed Hinges + Cream Micro-Fluting');

    // 1B. TV-TALL-GLASS (305 / 1 ft x 1960 x 340 — starts above floating credenza at Y=600, seamless 27104 LV Hazel)
    add('living', 'TV-TALL-GLASS (305W / Y600..2560)', 'LIV-GLS-SIDE', '1-Ft Upper Display Vertical Sides (L/R)', 2, `${T}mm`, 1960, 320, 0, 1, `340 total - 20mm door frame = 320 D; Merino 27104 LV Hazel seamless w/ DB & TV; front -1mm EB`);
    add('living', 'TV-TALL-GLASS (305W / Y600..2560)', 'LIV-GLS-TB', '1-Ft Upper Display Top & Bottom', 2, `${T}mm`, 305 - T2, 320, 0, 1, `ICW 305 - ${T2} = ${305 - T2}; Merino 27104 LV Hazel; front -1mm EB`);
    add('living', 'TV-TALL-GLASS (305W / Y600..2560)', 'LIV-GLS-BACK', '1-Ft Upper Display Back Panel (27104 Hazel)', 1, `${BACK_T}mm`, 1956, 301, 0, 0, `Seamless Merino 27104 LV Hazel back + LED channel groove`);

    // 1C. TV-WAVE BACK WALL (3300 x 1960 = 3x 1100W modules + R320 Curved East Design Border -> CNC HDHMR Cutout)
    add('living', 'TV-WAVE-WALL (3300W)', 'LIV-WAVE-BASE', 'TV Unit Wavy Wall Sub-Back Panel (HDHMR)', 3, 'HDHMR', 1960, 1100, 0, 0, `3 equal 1100mm modules framed inside R320 curved East arch border (HDHMR)`);
    add('living', 'TV-WAVE-WALL (3300W)', 'LIV-WAVE-CNC', 'TV Unit 3D Wavy CNC Relief Panel (HDHMR)', 3, 'HDHMR', 1960, 1100, 2, 2, `3x 1100W CNC wavy carved HDHMR; -2mm EB perimeter`, true);
    add('living', 'TV-WAVE-WALL (3300W)', 'LIV-WAVE-BDR', 'Curved East R320 Arch Border Trim (HDHMR)', 1, 'HDHMR', 2280, 320, 0, 0, `60mm curved arch border CNC-routed around East top/right wave edge in 27104 Hazel`);

    // 1D. TV-FLOATING CREDENZA (3600W x 380H x 420D — Merino 22261 MR+ TM Ecru: 300L R140 + 5x 600 Drawers + 300R R190)
    add('living', 'TV-FLOATING (3600W / 5-Drw)', 'LIV-TV-TOPBOT', 'Floating Credenza 5-Bay Top & Bottom Carcass (3000W)', 2, `${T}mm`, 3000, 401, 0, 1, `5x600 rectangular bay top/bottom (3000W, joins L/R curved ends); 420 - 19 front = 401 D`);
    add('living', 'TV-FLOATING (3600W / 5-Drw)', 'LIV-TV-CURVETB', 'Dual-Curved Waterfall End Top/Bottom Plates (L & R)', 4, `${T}mm`, 300, 401, 0, 1, `2 top + 2 bottom plates for 300mm L (R140) & 300mm R (R190) curved ends`);
    add('living', 'TV-FLOATING (3600W / 5-Drw)', 'LIV-TV-CURVERIB', 'Dual-Curved End Internal Vertical Ribs (L/R Ends)', 4, `${T}mm`, 380 - T2, 340, 0, 0, `2 ribs per 300mm curved waterfall end (L & R); kerf-bent skin wrap`);
    add('living', 'TV-FLOATING (3600W / 5-Drw)', 'LIV-TV-DIV', 'Credenza Outer Bay End & Internal Vertical Dividers', 6, `${T}mm`, 398, 380 - T2, 1, 0, `2 bay ends + 4 dividers across 3000W (5x 600mm bays); H 380 - ${T2} = ${380 - T2}`);
    add('living', 'TV-FLOATING (3600W / 5-Drw)', 'LIV-TV-BACK', 'Credenza Recessed Wall-Mount Back', 1, `${BACK_T}mm`, 3000, 376, 0, 0, `Wall cleat French-mount across 3000 5-drawer carcass`);
    const tvBayICW = (3000 - 6 * T) / 5; // 577.2 -> 577
    addTelescopicDrawer('living', 'TV-FLOATING (3600W / 5-Drw)', 'LIV-TV-DRW', 5, 600, 4, 344, 350, 260, 'TV Credenza');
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
    // 2. PARALLEL KITCHEN ('kitchen')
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

    // G1 & G2 Sage Green Fluted-Glass Cabinets (2x 900W w/ 2 Pull-Down Elevator Racks) & W1 (750W)
    add('kitchen', 'G1/G2 Fluted + Pull-Down (2x 900W)', 'KIT-G-SIDE', 'G1/G2 Vertical Sides (2 units, Sage Green Merino)', 4, `${T}mm`, 786, 360, 0, 1, `2 units x 2 sides; front -1mm EB`);
    add('kitchen', 'G1/G2 Fluted + Pull-Down (2x 900W)', 'KIT-G-TB', 'G1/G2 Top & Bottom (2 units)', 4, `${T}mm`, 900 - T2, 360, 0, 1, `ICW ${900 - T2} housing 2x Pull-Down Dish/Bowl Racks`);
    add('kitchen', 'G1/G2 Fluted + Pull-Down (2x 900W)', 'KIT-G-SHAKER-STILE', 'Fluted-Glass Shaker Door Stiles (4 Doors = 8x)', 8, `${T}mm`, 782, 52, 2, 2, `Merino Sage Green 52W vertical frame stiles w/ 4mm fluted glass groove`, true);
    add('kitchen', 'G1/G2 Fluted + Pull-Down (2x 900W)', 'KIT-G-SHAKER-RAIL', 'Fluted-Glass Shaker Door Top/Bot Rails (4 Doors = 8x)', 8, `${T}mm`, 342, 52, 2, 2, `446W door - 2x52 stiles = 342W Merino Sage Green rails + brass pulls`, true);
    add('kitchen', 'G1/G2 Fluted + Pull-Down (2x 900W)', 'KIT-G-BACK', 'G1/G2 Back Panels', 2, `${BACK_T}mm`, 890, 776, 0, 0, `Concealed wall back`);

    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-SIDE', 'W1 Vertical Sides (Sage Green Merino)', 2, `${T}mm`, 786, 360, 0, 1, `Front -1mm EB`);
    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-TB', 'W1 Top & Bottom', 2, `${T}mm`, 750 - T2, 360, 0, 1, `ICW ${750 - T2}`);
    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-SHF', 'W1 Adjustable Shelves', 2, `${T}mm`, 750 - T2 - 1, 330, 0, 1, `ICW - 1mm slip fit`);
    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-DOOR', 'W1 Hinged Shutters (L/R Sage Green Merino)', 2, `${T}mm`, 782, 371, 2, 2, `Merino Sage Green; 750/2 - 4 = 371W; 4E 1mm EB`, true);
    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-BACK', 'W1 Back Panel', 1, `${BACK_T}mm`, 776, 740, 0, 0, `Wall mount back`);

    // Kitchen Upper Lofts (L1: 5x620 Sage Green Dry @ 380mm FLUSH depth, L2: 2x715 Rear @ 600D, L3: 1x700 Sage Green Wet @ 600D)
    for (const [id, qty, w] of [['L1', 5, 620], ['L2', 2, 715], ['L3', 1, 700]]) {
      const loftBoxD = id === 'L1' ? 360 : 580;
      const isSageLoft = id === 'L1' || id === 'L3';
      add('kitchen', `${id} Lofts (${qty}x ${w}W${isSageLoft ? (id === 'L1' ? ' Sage Green 380D' : ' Sage Green 600D') : ''})`, `KIT-${id}-SIDE`, `${id} Loft Sides`, qty * 2, `${T}mm`, 640, loftBoxD, 0, 1, `${id === 'L1' ? '380 flush same depth as G1/G2/W1 - 20 door = 360D' : '600 total - 20 door = 580D'}`);
      add('kitchen', `${id} Lofts (${qty}x ${w}W${isSageLoft ? (id === 'L1' ? ' Sage Green 380D' : ' Sage Green 600D') : ''})`, `KIT-${id}-TB`, `${id} Loft Top & Bottom`, qty * 2, `${T}mm`, w - T2, loftBoxD, 0, 1, `ICW ${w - T2} x ${loftBoxD}D`);
      add('kitchen', `${id} Lofts (${qty}x ${w}W${isSageLoft ? (id === 'L1' ? ' Sage Green 380D' : ' Sage Green 600D') : ''})`, `KIT-${id}-DOOR`, `${id} Loft Shutters${isSageLoft ? ' (Sage Green Merino)' : ''}`, qty, `${T}mm`, 636, w - 4, 2, 2, `${isSageLoft ? 'Merino Sage Green (#748f71); ' : ''}${w} - 4mm gap; 4E 1mm EB`, true);
      add('kitchen', `${id} Lofts (${qty}x ${w}W${isSageLoft ? (id === 'L1' ? ' Sage Green 380D' : ' Sage Green 600D') : ''})`, `KIT-${id}-BACK`, `${id} Loft Backs`, qty, `${BACK_T}mm`, w - 10, 630, 0, 0, `Loft back`);
    }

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
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-7-DOORS', '7 Full-Height Seamless Wardrobe Doors', 7, `${T}mm`, 2544, 403, 2, 2, `2850/7 - 4 = 403.1W; -2mm 4E EB + straighteners`, true, 'Terracotta-Blush Merino (#cc8473) all 7 doors + Brushed Bronze Pulls');
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-CURVE-END', 'Full-Height Wardrobe Curved Entrance End Ribs & Skin (R=180)', 2, `${T}mm`, 2400, 180, 2, 2, `Terracotta-Blush Merino (#cc8473) curved R=180 bullnose end at X=2900..3080 (2400+250 splice to 2650 soffit)`, true);

    // 18 Concealed Drawers (4+5+5 = 14x in 758mm bays, 4x in 481mm W4 bay on 480mm runner)
    addTelescopicDrawer('master', 'MB-C1..C4 Drawers (18x)', 'MB-DRW-LG', 14, 758, 38, 203.2, 480, 152, 'W1-W3 Bay');
    addTelescopicDrawer('master', 'MB-C1..C4 Drawers (18x)', 'MB-DRW-SM', 4, 481, 38, 203.2, 480, 152, 'W4 Bay');

    // 3B. MB-B1 Hydraulic Bed (1930 W x 2050 L Terracotta-Blush Merino Curved-Corner Cot)
    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-SIDE', 'Curved-Corner Storage Bed Side Aprons (L/R)', 2, `${T}mm`, 2050, 270, 0, 1, `Terracotta-Blush Merino (#cc8473) BWP sides + R=80 foot corners`);
    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-HEADFOOT', 'Storage Bed Head & Foot Planks', 2, `${T}mm`, 1892, 270, 0, 1, `1930 - ${T2} = ${1892} captive in Terracotta-Blush Merino`);
    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-PART', 'Under-Bed Longitudinal & Cross T-Dividers', 2, `${T}mm`, 2012, 240, 0, 0, `4-quadrant hydraulic support`);
    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-CROSS', 'Under-Bed Cross Partition', 1, `${T}mm`, 1892, 240, 0, 0, `Cross stiffening web`);
    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-DECK', 'Hydraulic Mattress Lifting Deck (Split Pair)', 2, `${T}mm`, 1930, 1025, 2, 2, `Split 2x 1930x1025 for zero-waste 8x4 nesting + strength`);

    // 3C. 4-In Warm Stucco Feature Wall: 3 Stacked Bedside Arches (N1) + Blush Curved-Shoulder Headboard & 3 Equal Above-Bed Arches (H1)
    add('master', 'MB-H1 Blush Headboard & 3+3 Stucco Arches (HDHMR)', 'MB-H1-ROUND-FRM', 'Curved-Shoulder Headboard Frame & Blush Pad (2-Pc Join, R=260)', 2, 'HDHMR', 1091, 1070, 2, 2, `2181.2W x 1070H R=260 curved-shoulder frame + Dusty Blush Boucle upholstery`, true);
    add('master', 'MB-H1 Blush Headboard & 3+3 Stucco Arches (HDHMR)', 'MB-N1-ARCH-COL', 'Bedside 3-Stacked Backlit Stucco Arch Panel (Z 950..1200)', 1, 'HDHMR', 2110, 250, 2, 2, `3 stacked 170x310 backlit stucco niches above floating N1 drawer (Zero pendant)`, true);
    add('master', 'MB-H1 Blush Headboard & 3+3 Stucco Arches (HDHMR)', 'MB-H1-ARCH-L', 'Bed-Rest Left Backlit Stucco Arch Panel (300x460)', 1, 'HDHMR', 1230, 724, 2, 2, `300x460 arched niche at Y=1540 in warm textured stucco (#dfd3c3)`, true);
    add('master', 'MB-H1 Blush Headboard & 3+3 Stucco Arches (HDHMR)', 'MB-H1-ARCH-C', 'Bed-Rest Center Backlit Stucco Arch Panel (300x460)', 1, 'HDHMR', 1230, 724, 2, 2, `300x460 center equal arched niche at Y=1540 w/ warm crown LED`, true);
    add('master', 'MB-H1 Blush Headboard & 3+3 Stucco Arches (HDHMR)', 'MB-H1-ARCH-R', 'Bed-Rest Right Backlit Stucco Arch Panel (300x460)', 1, 'HDHMR', 1230, 724, 2, 2, `300x460 right equal arched niche at Y=1540 w/ warm crown LED`, true);
    add('master', 'MB-H1 Blush Headboard & 3+3 Stucco Arches (HDHMR)', 'MB-H1-ARCH-BK', 'Above-Bed Warm Stucco Wall Rear HDHMR Backing Pair', 2, 'HDHMR', 1230, 1091, 0, 0, `2x 1090.6W rear LED wire-groove backing above bed (Z 1200..3381.2)`);
    add('master', 'MB-H1 Blush Headboard & 3+3 Stucco Arches (HDHMR)', 'MB-N1-ARCH-BK', 'Bedside 3-Arch Wall Rear HDHMR Backing (Z 950..1200)', 1, 'HDHMR', 2110, 250, 0, 0, `250W rear LED wire-groove backing behind 3 stacked bedside arches`);
    add('master', 'MB-N1 Floating Bedside (250W)', 'MB-N1-TB', 'Floating Bedside Top & Bottom (Terracotta-Blush Merino)', 2, `${T}mm`, 400, 250, 2, 1, `Floating 400D x 250W @ Y 380..540`);
    add('master', 'MB-N1 Floating Bedside (250W)', 'MB-N1-SIDE', 'Floating Bedside Vertical Sides', 2, `${T}mm`, 400, 122, 0, 1, `160 - ${T2} = 122 (no legs, switchboard above)`);
    add('master', 'MB-N1 Floating Bedside (250W)', 'MB-N1-DRW', 'Floating Bedside Drawer Front (242 x 148)', 1, `${T}mm`, 242, 148, 2, 2, `Terracotta-Blush Merino (#cc8473) + Bronze Pull; 4E 1mm EB`, true);

    // 3D. M1 Terracotta-Blush Floating Dresser (900W = 600 Wavy Mirror + 300 Arch-Top Tower)
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-TB', 'Dresser Knee-Height Drawer Top & Bottom', 2, `${T}mm`, 900, 400, 2, 1, `Terracotta-Blush Merino (#cc8473); 600 AFF knee clear`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-SIDE', 'Dresser Drawer Carcass Sides', 2, `${T}mm`, 380, 102, 0, 1, `140 - ${T2} = 102`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-DRW-FRT', 'Full-Width Floating Dresser Drawer Front', 1, `${T}mm`, 894, 134, 2, 2, `Terracotta-Blush Merino 900 - 6mm reveal; 4E 1mm EB`, true);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-DRW-BOX', 'Dresser Drawer Box Inner F/B', 2, `${T}mm`, 798, 86, 0, 1, `862 - 26mm runner - ${T2} = 798`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-DRW-SD', 'Dresser Drawer Box Sides', 2, `${T}mm`, 320, 86, 0, 1, `350mm undermount runner`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-DRW-BTM', 'Dresser Drawer Bottom', 1, `${DRW_BTM_T}mm`, 814, 304, 0, 0, `Grooved 8mm base`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1A-SIDE', 'Wavy Mirror Display Niche Sides (600W x 200D)', 2, `${T}mm`, 1770, 199, 0, 1, `Y 780..2550 = 1770H`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1A-SHF', 'Wavy Mirror Illuminated Niche Shelves (6x)', 6, `${T}mm`, 562, 169, 0, 1, `600 - ${T2} = 562 ICW`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1A-DOOR', 'Organic Wavy Perimeter-Lit Mirror Backing Panel', 1, `${T}mm`, 1768, 562, 2, 2, `Organic undulating wavy mirror + warm LED halo backing`, true);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1B-SIDE', 'Arch-Top Display Tower Sides (300W x 400D)', 2, `${T}mm`, 1860, 399, 0, 1, `Terracotta-Blush Merino 400D tower up to R=132 arch crown (Y 740..2600)`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1B-TB', 'Arch-Top Tower Base & Curved Crown Arch', 2, `${T}mm`, 399, 262, 1, 0, `300 - ${T2} = 262 ICW; CNC R=132 arch top + 6 backlit shelves`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1-BACK', 'Dresser Full Back Panels (600 + 300)', 1, `${BACK_T}mm`, 1860, 890, 0, 0, `Mounted to East wall`);

    // =========================================================================
    // 4. BEDROOM 1 — KIDS ROOM ('bedroom1' — 4-View Aligned: Celestial Blue 21082, Flamingo Pink 22134, Oak & Chalk Cream)
    // =========================================================================
    const br1Icw = 880 - T2; // 842 mm clear bay
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-PLINTH', 'Wardrobe Plinth Front/Back + Cross Ribs', 2, `${T}mm`, 880, 102, 0, 0, `101.6 skirting plinth`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-VERT', 'Wardrobe Full-Height Sides (L/R)', 2, `${T}mm`, 2588, 610, 0, 1, `2690 false ceiling - 101.6 plinth = 2588.4H; front -1mm EB`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-HORIZ', 'Wardrobe Base, Drw Cap, Loft Shelf & Roof', 4, `${T}mm`, br1Icw, 590, 0, 1, `880 - ${T2} = ${br1Icw}; Y=559 drw cap & Y=2101 loft shelf; front -1mm EB`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-SHF', 'Wardrobe Storage Shelves (Above Drawers)', 2, `${T}mm`, br1Icw - 1, 500, 0, 1, `ICW - 1mm slip fit; front -1mm EB`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-SCRIBE', 'Murphy Gap + West Margin Scribe Fillers (2x 40W)', 2, `${T}mm`, 2690, 40, 2, 2, `Celestial Blue 21082 (#6e93b3); seals hinge & north clearance up to false ceiling`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-BACK', 'Wardrobe Back Panel', 1, `${BACK_T}mm`, 2588, 872, 0, 0, `Full height BWP back`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-LOFT', 'W1 Upper 2 Loft Shutters [Celestial Blue 21082 Fluted]', 2, `${T}mm`, 576, 436, 2, 2, `Celestial Blue 21082 Fluted (#6e93b3); Y 2094..2688 (matches View 1); 4E 1mm EB`, true, '110° Hinges + Blue Fluting');
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-DOOR', 'W1 Main Hinged Doors [Dual-Tone: Center Flamingo Pink + Outer Celestial Blue Fluted]', 2, `${T}mm`, 1518, 436, 2, 2, `Y 572..2090 (0 oversize split on 8x4!); Outer 170W Celestial Blue 21082 + Inner 266W Flamingo Pink 22134 Fluted; 4E`, true, 'Brass Vertical Handles + Dual Fluting');
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-C1-DRW-TOP', 'W1 Upper External Drawer Front [Celestial Blue 21082]', 1, `${T}mm`, 876, 220, 2, 2, `Celestial Blue 21082 (#6e93b3) upper external front (Y 330..550); 4E 1mm EB`, true);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-C1-DRW-BTM', 'W1 Lower External Drawer Front [Flamingo Pink 22134]', 1, `${T}mm`, 876, 220, 2, 2, `Flamingo Pink 22134 (#dfa1ab) lower external front (Y 105..325); 4E 1mm EB`, true);
    addTelescopicDrawer('bedroom1', 'BR1-C1 External Drawers (2x)', 'BR1-DRW-BOX', 2, br1Icw, 40, 220, 508, 169, 'BR1 Wardrobe External Box');

    // BR1 Murphy Wall-Bed Cabinet (1500W x 2690H x 740D) + Thick 160W Cream-Fluted Entrance Dummy
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-SIDE', 'Murphy Tower Vertical Sides [Natural Oak]', 2, `${T}mm`, 2690, 740, 0, 1, `Natural Oak 740D housing up to 2690 false ceiling`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-ROOF-SHF', 'Murphy Top Roof & Loft Bottom Deck [Natural Oak]', 2, `${T}mm`, 1462, 740, 0, 1, `1500 - ${T2} = 1462`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-BACK', 'Murphy Structural Back (2x2 Jointed) [Celestial Blue Alcove]', 4, `${T}mm`, 1345, Math.round((1500 - T2) / 2), 0, 0, `Celestial Blue 21082 upper bed alcove behind channeled cream headboard; split 2x2 for 8x4 sheet`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-FASCIA', 'Murphy Flush Folding Fascia (2-Pc Biscuit Join)', 2, `${T}mm`, 1950, 649, 2, 2, `Celestial Blue 21082; 1300W split into 2x 649mm base backing; 4E`, true);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-PRINCESS-MEDALLIONS', 'Murphy Princess Round-Round CNC Arch & Concentric Disc Overlays', 2, 'HDHMR', 1770, 575, 2, 2, `CNC scalloped arch + concentric round circles in Flamingo Pink 22134 & Celestial Blue 21082`, true);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-PRINCESS-ALCOVE', 'Murphy Inner Princess Cloud Wing & Concentric Arch Panels', 1, 'HDHMR', 1200, 1180, 2, 2, `Concealed inside-alcove layered Flamingo Pink/Celestial Blue rings + brass tiara crown`, true);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-COT-SD', 'Murphy Cot Frame Long Rails (L/R)', 2, `${T}mm`, 1950, 290, 0, 1, `Heavy frame housing mattress`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-COT-FB', 'Murphy Cot Frame Head/Foot + Deck', 2, `${T}mm`, 1262, 290, 0, 1, `1300 - ${T2} = 1262`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-LOFT-DR', 'Murphy Upper 4 Loft Shutters [ALL Flamingo Pink 22134 Fluted]', 4, `${T}mm`, 576, 371, 2, 2, `All 4 Flamingo Pink 22134 Fluted (#dfa1ab, matches View 1); 4E 1mm EB`, true, 'Brass Round Knobs + Pink Fluting');
    add('bedroom1', 'BR1-DM Curvy HDHMR Dummies (Entrance, Study & Bay)', 'BR1-DM-ENT-PILLAR', 'Entrance-Side Thick Curved Cream-Fluted HDHMR Dummy Pillar', 2, 'HDHMR', 2400, 731, 2, 2, `Chalk-Cream Micro-Fluted 160W x 731D bullnose column beside bed to FC`, true);

    // BR1 Vastu East Window Wall (3550W): NE Study + Curved-Oak Bay Seat & Pink Loft + SE Dual-Tone Chest/Mirror & Blue Loft + Pink Bookshelf
    add('bedroom1', 'BR1-T NE Study Desk (875W)', 'BR1-T-TOP', 'Vastu NE Study Desk Top [Flamingo Pink 22134]', 1, `${T}mm`, 875, 550, 2, 2, `Flamingo Pink 22134 desktop over open Vastu wall w/ LED oak shelf; 4E`, true);
    add('bedroom1', 'BR1-T NE Study Desk (875W)', 'BR1-T-LEG', 'Study Desk L/R End Gables [Natural Oak, Bay-Side Curved Ply]', 2, `${T}mm`, 725, 550, 0, 2, `North flat gable + bay-side (Z=875) CNC R=200/R=105 curved front oak ply`, true);
    add('bedroom1', 'BR1-T NE Study Desk (875W)', 'BR1-T-DRW', 'Under-Desk Stationery Drawer Front [Flamingo Pink 22134]', 1, `${T}mm`, 839, 110, 2, 2, `Flamingo Pink 22134 front (matches View 2 & 3); slim 110H pencil drawer`, true);
    add('bedroom1', 'BR1-T NE Study Desk (875W)', 'BR1-T-SHF', 'Study Open Floating Wall Display Shelf [Natural Oak]', 1, `${T}mm`, 835, 220, 2, 2, `Single floating oak ledge @ Y=1450 w/ LED below (no closed storage)`, true);
    add('bedroom1', 'BR1-DM Curvy HDHMR Dummies (Entrance, Study & Bay)', 'BR1-DM-BAY-OAK-ARCH', 'Bay Inner Natural Oak Curved Arch Sleeve & Right-Pier Book Nook (30T)', 2, `${T}mm`, 1620, 472, 2, 2, `Slim 30mm Warm Natural Oak curved bay lining + 4 illuminated oak display cubbies`, true);
    add('bedroom1', 'BR1-DM Curvy HDHMR Dummies (Entrance, Study & Bay)', 'BR1-DM-BAY-CURVE-HDR', 'Bay Window Slim-Buffer Curved Arch Top Header [Chalk Cream]', 1, 'HDHMR', 1675, 450, 2, 2, `Reduced side padding (45 Chalk + 30 Oak) gives +125mm to SE Dresser`, true);
    add('bedroom1', 'BR1-DM Curvy HDHMR Dummies (Entrance, Study & Bay)', 'BR1-DM-BAY-CURVE-LEG', 'Bay Window Slim Vertical Jamb Trims [Chalk Cream]', 2, 'HDHMR', 1225, 45, 2, 2, `Slim 45W front fascia strips (Y=450..1675) flush w/ piers`, true);
    add('bedroom1', 'BR1-DM Curvy HDHMR Dummies (Entrance, Study & Bay)', 'BR1-DM-BAY-PIER', 'Bay Seamless Slim Return Jamb Piers [Chalk Cream 45W]', 2, 'HDHMR', 1675, 476, 2, 2, `Reduced 45W down-to-seat left/right piers (Y=450..2125)`, true);

    add('bedroom1', 'BR1-S Bay Window Seat (1675W)', 'BR1-S-TOP', 'Bay Window Seat Bench Top [Natural Oak]', 1, `${T}mm`, 1675, 500, 2, 1, `450 H incl. Cream Linen cushion (1525 inner seat clear); front & ends EB`);
    add('bedroom1', 'BR1-S Bay Window Seat (1675W)', 'BR1-S-VERT', 'Bay Seat End Sides & Center Divider', 3, `${T}mm`, 499, 332, 0, 1, `Supports bench & 2 Chalk Cream cutout drawers`);
    add('bedroom1', 'BR1-S Bay Window Seat (1675W)', 'BR1-S-PLINTH', 'Bay Seat Recessed Plinth [Chalk Cream]', 2, `${T}mm`, 1675, 80, 0, 0, `80mm base`);
    addTelescopicDrawer('bedroom1', 'BR1-S Bay Window Seat (1675W)', 'BR1-SD', 2, 809.5, 2, 290, 400, 239, 'Window Seat [Chalk Off-White Cream w/ Pill Cutouts]');

    add('bedroom1', 'BR1-M SE Mirror Cab (1000W)', 'BR1-M-SIDE', 'South-East Mirror & Chest Tower Vertical Sides (2092H)', 2, `${T}mm`, 2092, 400, 0, 1, `Expanded to 1000W SE corner (Z=2550..3550) under 580 loft; front -1mm EB`);
    add('bedroom1', 'BR1-M SE Mirror Cab (1000W)', 'BR1-M-SHF', 'Mirror Tower Storage Shelves (5x)', 5, `${T}mm`, 1000 - T2, 370, 0, 1, `ICW ${1000 - T2}`);
    add('bedroom1', 'BR1-M SE Mirror Cab (1000W)', 'BR1-M-CHEST-DRW', 'SE Tower 3-Tier Chest Drawers [Flamingo Pink 22134 + Blue Stars]', 3, `${T}mm`, 980, 240, 2, 2, `1000W wider Flamingo Pink (#dfa1ab) drawers w/ Celestial Blue Star Knobs; 4E`, true);
    add('bedroom1', 'BR1-M SE Mirror Cab (1000W)', 'BR1-M-DOOR', 'SE Active Mirror Door (636W Right-Open) + Corner Pocket Panel', 2, `${T}mm`, 1317, 636, 2, 2, `636W Active Mirror Door hinged Left opening FROM RIGHT w/ symmetric Blue|Pink|Blue (150+336+150) fluted face`, true);
    add('bedroom1', 'BR1-M SE Mirror Cab (1000W)', 'BR1-M-BACK', 'Mirror Tower Back', 1, `${BACK_T}mm`, 2092, 992, 0, 0, `Wall mount back`);

    add('bedroom1', 'BR1-BS South-Wall Pink Arch Bookshelf (420W)', 'BR1-BS-GABLE', 'Full-Height Pink Bookshelf Sides [Flamingo Pink 22134]', 2, `${T}mm`, 2400, 340, 2, 2, `Merino 22134 Flamingo Pink 2400H + 210mm top arch splice on South wall (X 2780..3200)`, true);
    add('bedroom1', 'BR1-BS South-Wall Pink Arch Bookshelf (420W)', 'BR1-BS-SHF', 'Bookshelf Interior Shelves & Plinth (7x)', 7, `${T}mm`, 384, 314, 0, 1, `Bright Linen interior shelves for colorful binders, books & planters`);
    add('bedroom1', 'BR1-BS South-Wall Pink Arch Bookshelf (420W)', 'BR1-BS-ARCH-CROWN', 'Bookshelf Top Arch Cutout Fascia & Stepped Cornice', 2, `${T}mm`, 550, 444, 2, 2, `Flamingo Pink R=156 open top arch + layered crown moulding`, true);
    add('bedroom1', 'BR1-BS South-Wall Pink Arch Bookshelf (420W)', 'BR1-BS-GLASS-STILES', 'Middle & Lower Shaker Glass Door Frames (2 Tiers)', 4, `${T}mm`, 1000, 48, 2, 2, `Flamingo Pink shaker stiles/rails w/ 6mm clear glass panes & brass knobs`, true);

    add('bedroom1', 'BR1-O Rectangular Bay & Dresser Loft (2675W)', 'BR1-O-BAY-TB', 'Bay Rectangular Loft Top & Bottom (1675W)', 2, `${T}mm`, 1675, 400, 0, 1, `Rectangular loft over slim 1675 bay window (Y=2110..2690)`);
    add('bedroom1', 'BR1-O Rectangular Bay & Dresser Loft (2675W)', 'BR1-O-DRS-TB', 'Dresser Rectangular Loft Top & Bottom (1000W)', 2, `${T}mm`, 1000, 400, 0, 1, `Expanded loft over SE 1000 mirror dresser (Y=2110..2690)`);
    add('bedroom1', 'BR1-O Rectangular Bay & Dresser Loft (2675W)', 'BR1-O-DIV', 'Rectangular Loft Vertical Dividers', 6, `${T}mm`, 542, 400, 0, 1, `Divides 3x558 bay + 2x500 dresser loft compartments`);
    add('bedroom1', 'BR1-O Rectangular Bay & Dresser Loft (2675W)', 'BR1-O-BAY-DR', 'Bay Rectangular Loft Shutters (3x554W) [Flamingo Pink 22134]', 3, `${T}mm`, 576, 554, 2, 2, `Flamingo Pink 22134 (#dfa1ab) above 1675 bay arch w/ brass knobs; 4E 1mm EB`, true);
    add('bedroom1', 'BR1-O Rectangular Bay & Dresser Loft (2675W)', 'BR1-O-DRS-DR', 'SE Dresser Loft Shutters (2x496W) [Celestial Blue 21082 Fluted]', 2, `${T}mm`, 576, 496, 2, 2, `Expanded 496W Celestial Blue 21082 Fluted (#6e93b3) above 1000W SE dresser; 4E`, true);

    // BR1 North Kids Activity Trio (Open Floor Below: Whiteboard + Arch Chalkboard + LEGO Panel)
    add('bedroom1', 'BR1-ACT North Kids Activity Wall (Trio)', 'BR1-ACT-WHITEBOARD', 'Magnetic Whiteboard Framed Backing (Celestial Blue)', 1, `${T}mm`, 720, 560, 2, 2, `560x720 dry-erase magnetic board over hot-air balloon wallpaper`, true);
    add('bedroom1', 'BR1-ACT North Kids Activity Wall (Trio)', 'BR1-ACT-CHALK-LEGO', 'Flamingo Arch Chalkboard & 4-Zone LEGO Panel Backings (2x)', 2, `${T}mm`, 720, 540, 2, 2, `520x720 Flamingo Pink Arch Chalkboard + 540x720 4-Color LEGO Wall`, true);

    // =========================================================================
    // 5. BEDROOM 2 — PARENT ROOM ('bedroom2' — Warm Beige Merino Wardrobe & Bed)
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
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-D-DOORS', 'Wardrobe Full Doors (6x Warm Parent Beige Merino)', 6, `${T}mm`, 2584, 366, 2, 2, `2220/6 - 4 = 366W Warm Beige Merino (#d8cab8) + Linen Cream center; 4E 1mm EB`, true);
    add('bedroom2', 'BR2-U/F Pocket & Scribe', 'BR2-U-DIV', 'Used-Clothes Pocket Internal Divider', 1, `${T}mm`, 1400, 565, 0, 1, `Above drawer cap Y=966..2366`);
    add('bedroom2', 'BR2-U/F Pocket & Scribe', 'BR2-U-DOOR', 'Flush Side-Opening Pocket Shutter (clears Curved End)', 1, `${T}mm`, 1250, 375, 2, 2, `Warm Beige Merino (#d8cab8) pocket door beside R=200 curved corner; 4E 1mm EB`, true);
    add('bedroom2', 'BR2-U/F Pocket & Scribe', 'BR2-W-CURVE-END', 'Full-Height Wardrobe Curved Corridor End (R=200)', 2, `${T}mm`, 2400, 200, 2, 2, `Warm Parent Beige Merino (#d8cab8) curved R=200 entrance return (2400+290 splice to 2690 FC)`, true);
    add('bedroom2', 'BR2-U/F Pocket & Scribe', 'BR2-F-SCRIBE', 'West Wall-Gap Scribe Filler (80W)', 1, `${T}mm`, 2690, 80, 2, 2, `Warm Beige Merino (#d8cab8) closing 2220 -> 2300mm wall gap`, true);
    addTelescopicDrawer('bedroom2', 'BR2-C1..C3 Drawers (13x)', 'BR2-DRW', 13, br2Bay, 40, 203.2, 508, 152, 'BR2 Wardrobe');

    // BR2 Parent Storage Bed (1630W x 2100L in Warm Beige Merino #d8cab8), Arch Headboard & Floating Bedside
    add('bedroom2', 'BR2-B Parent Storage Bed (1630W)', 'BR2-B-SIDE', 'Storage Bed Side Aprons (Warm Beige Merino)', 2, `${T}mm`, 2100, 300, 0, 1, `19mm BWP in Warm Parent Beige Merino (#d8cab8)`);
    add('bedroom2', 'BR2-B Parent Storage Bed (1630W)', 'BR2-B-HEADFOOT', 'Storage Bed Head & Foot Planks (Warm Beige Merino)', 2, `${T}mm`, 1630 - T2, 300, 0, 1, `1630 - ${T2} captive in Warm Parent Beige Merino`);
    add('bedroom2', 'BR2-B Parent Storage Bed (1630W)', 'BR2-B-PART', 'Under-Bed Center Partition', 1, `${T}mm`, 2062, 285, 0, 0, `Center load web`);
    add('bedroom2', 'BR2-B Parent Storage Bed (1630W)', 'BR2-B-DECK', 'Hydraulic Mattress Deck (Split Pair)', 2, `${T}mm`, 1630, 1050, 2, 2, `2x 1630x1050 split deck`);
    add('bedroom2', 'BR2-HB Arch Headboard', 'BR2-HB-ARCH-HALF', 'Rounded Arch CNC Base Panels (Left/Right Half)', 2, `${T}mm`, 2400, 915, 2, 2, `Joins cleanly into 1830W x 2400H Warm Beige arch (#cbbba6) on 8x4!`);
    add('bedroom2', 'BR2-N Bedside (360W)', 'BR2-N-TOP', 'Floating Bedside Top & Base (Warm Beige Merino)', 2, `${T}mm`, 380, 360, 2, 2, `Floating Warm Beige Merino (#d8cab8) cube clearing wardrobe drawers`, true);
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
