// Unit 6_3BHK — Complete Carpentry Cut-List, Gap Formulas, Substrate Rules (BWP Ply / Block Board / HDHMR >8ft) & Laminate-First Sheet Optimizer
// Factory Workflow: Paste Merino Laminate onto full sheets FIRST (e.g., Merino 56156 TD Carnaby Wood inside + Exterior colors), THEN nest & cut.
// Works in both Browser (window.CutoutEngine) and Node/VM verification.
(function (root) {
  'use strict';

  const ROOM_META = {
    living: { id: 'living', name: 'Living (TV & Mandir)', color: '#2b6cb0', badge: 'LIV' },
    kitchen: { id: 'kitchen', name: 'Kitchen', color: '#c05621', badge: 'KIT' },
    master: { id: 'master', name: 'Master Bedroom', color: '#2f855a', badge: 'MB' },
    bedroom1: { id: 'bedroom1', name: 'Bedroom 1 (Kids)', color: '#6b46c1', badge: 'BR1' },
    bedroom2: { id: 'bedroom2', name: 'Bedroom 2 (Parent)', color: '#2c7a7b', badge: 'BR2' }
  };

  // Laminate definitions used across full-sheet pre-lamination before CNC/Beam-Saw cutting
  const LAMINATE_META = {
    '56156-TD': {
      key: '56156-TD',
      code: '56156 TD',
      name: 'Merino 56156 TD Carnaby Wood (All Room Interiors)',
      short: '56156 TD Carnaby Wood',
      eb: '56156TD',
      hex: '#8e6548',
      border: '#4d321f',
      textInk: '#fff8ef',
      grain: 'wood'
    },
    'SAGE': {
      key: 'SAGE',
      code: '22153 / 22153 VL',
      name: 'Merino 22153 Saga Green (Matte + 22153 VL Fluted) + 56156 TD',
      short: '22153 Saga Green / 56156 TD',
      eb: '22153VL',
      hex: '#748f71',
      border: '#2d472b',
      textInk: '#132412',
      grain: 'solid'
    },
    '27164-BALLET': {
      key: '27164-BALLET',
      code: '27164 LV + ROSE GOLD',
      name: 'Merino 27164 LV Ballet (8ft split w/ 12mm Rose Gold Strip) + 56156 TD',
      short: '27164 LV + Rose Gold Strip',
      eb: '27164LV',
      hex: '#cc8473',
      border: '#6e3426',
      textInk: '#2c110b',
      grain: 'solid'
    },
    '22261-ECRU': {
      key: '22261-ECRU',
      code: '22261 / 27184 LV',
      name: 'Merino 22261 MR+ TM Ecru & 27184 LV Hazel + 56156 TD Inner',
      short: '22261 Ecru / 27184 Hazel',
      eb: '27184LV',
      hex: '#dfd7ca',
      border: '#6c6252',
      textInk: '#241f18',
      grain: 'flute'
    },
    '21082-BLUE': {
      key: '21082-BLUE',
      code: '21082',
      name: 'Merino 21082 Celestial Blue (Pg 73) + 56156 TD Inner',
      short: '21082 Blue / 56156 TD',
      eb: '21082',
      hex: '#6e93b3',
      border: '#214564',
      textInk: '#0e2235',
      grain: 'solid'
    },
    '22134-PINK': {
      key: '22134-PINK',
      code: '22134',
      name: 'Merino 22134 Flamingo Pink (Pg 73) + 56156 TD Inner',
      short: '22134 Pink / 56156 TD',
      eb: '22134',
      hex: '#dfa1ab',
      border: '#79313e',
      textInk: '#351017',
      grain: 'solid'
    },
    'BR1-DUAL': {
      key: 'BR1-DUAL',
      code: '21082+22134',
      name: 'Kids 2-Color Combo (21082 Blue + 22134 Pink) + 56156 TD',
      short: '21082+22134 Combo / 56156 TD',
      eb: '21082 / 22134',
      hex: '#6e93b3',
      hex2: '#dfa1ab',
      border: '#442663',
      textInk: '#1b1129',
      grain: 'dual'
    },
    'BR2-BEIGE': {
      key: 'BR2-BEIGE',
      code: '21054 / 22107 VL',
      name: 'Merino 21054 MR+ TM Light Beige + 22107 VL Fluted Band + 56156 TD',
      short: '21054 Beige / 22107 VL Flute',
      eb: '21054 / 22107VL',
      hex: '#d8cab8',
      border: '#6d5c48',
      textInk: '#261e15',
      grain: 'solid'
    },
    '22107-VL': {
      key: '22107-VL',
      code: '22107 VL',
      name: 'Merino 22107 VL British Buff (Vertiline Fluted Band, Pg 52)',
      short: '22107 VL British Buff Flute',
      eb: '22107VL',
      hex: '#c8bba7',
      border: '#685942',
      textInk: '#261e12',
      grain: 'flute'
    },
    'NAT-OAK': {
      key: 'NAT-OAK',
      code: '15506 FNW RH',
      name: 'Merino 15506 FNW RH Balton Oak Beige (Pg 47) + 56156 TD',
      short: '15506 FNW Oak / 56156 TD',
      eb: '15506FNW',
      hex: '#c49e74',
      border: '#614322',
      textInk: '#291a0a',
      grain: 'wood'
    },
    'CHALK-CREAM': {
      key: 'CHALK-CREAM',
      code: '27181 LV',
      name: 'Merino 27181 LV Chalky White (Pg 23) + 56156 TD Inner',
      short: '27181 LV Chalky / 56156 TD',
      eb: '27181LV',
      hex: '#f2eee6',
      border: '#7a7263',
      textInk: '#29251e',
      grain: 'solid'
    },
    '14661-WALNUT': {
      key: '14661-WALNUT',
      code: '14661 RH',
      name: 'Merino 14661 RH Glaston Walnut (Pg 18/64) + 56156 TD',
      short: '14661 Walnut / 56156 TD',
      eb: '14661RH',
      hex: '#6b4b35',
      border: '#342114',
      textInk: '#fff7ee',
      grain: 'wood'
    },
    'CNC-PAINT': {
      key: 'CNC-PAINT',
      code: '27247 LV / CNC',
      name: 'Merino 27247 LV Stone (Stucco Arches) & CNC PU Mural',
      short: '27247 LV Stone / CNC PU',
      eb: '27247LV',
      name: 'CNC Stucco / Acrylic / PU Finish (Murals & Arches)',
      short: 'CNC Stucco / PU Finish',
      hex: '#cbbba6',
      border: '#5e503f',
      textInk: '#251e16',
      grain: 'cnc'
    }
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

  // Group fine modules into room-level Fabrication Elements for "Per Element × Laminate" sheet splitting
  function resolveElementGroup(room, mod) {
    if (room === 'living') {
      if (mod.startsWith('P1-MANDIR')) return 'Pooja Mandir (P1)';
      if (mod.startsWith('W-LEAF-MOON')) return 'Sofa Wall Leaf & Moon DXF';
      return 'Living DB & TV Unit';
    }
    if (room === 'kitchen') {
      if (/^(T2|T3|T4|T5|T6|O1|B1|S1)/.test(mod)) return 'Kitchen Base, Tandems & Oven';
      if (/^L[123]\s/.test(mod)) return 'Kitchen Upper Lofts (L1–L3)';
      return 'Kitchen Wall, Fluted & Crockery';
    }
    if (room === 'master') {
      if (mod.startsWith('MB-W') || mod.startsWith('MB-C')) return 'Master Wardrobe & Drawers';
      if (mod.startsWith('MB-B1') || mod.startsWith('MB-H1')) return 'Master Bed & Stucco Arches';
      return 'Master Bedside & Dresser';
    }
    if (room === 'bedroom1') {
      if (mod.startsWith('BR1-W ') || mod.startsWith('BR1-C1')) return 'Kids Wardrobe & External Drawers';
      if (mod.startsWith('BR1-WB') || mod.includes('Entrance')) return 'Kids Murphy Bed';
      if (mod.startsWith('BR1-T') || mod.startsWith('BR1-S') || mod.startsWith('BR1-DM')) return 'Kids Study, Bay Seat & Curved Frame';
      return 'Kids SE Dresser, Bookshelf & Lofts';
    }
    if (room === 'bedroom2') {
      if (mod.startsWith('BR2-W') || mod.startsWith('BR2-U') || mod.startsWith('BR2-C')) return 'Parent Wardrobe & Drawers';
      return 'Parent Bed, Arch & Side Table';
    }
    return mod;
  }

  // Resolve exact Laminate Combination & Substrate Material (Block Board for <=8ft doors/drawers vs HDHMR for >8ft full-height doors & CNC vs BWP Ply for carcasses)
  function resolveSpec(item, T) {
    const lbl = item.label;
    const mod = item.mod;
    const maxDim = Math.max(item.finL, item.finW);
    const over8Ft = maxDim > 2438; // Above 8 ft (2438 mm)

    let thick = item.thick;
    let lamKey = '56156-TD';
    let faceMode = 'both-56156'; // 'both-56156' | '56156+liner' | 'ext+56156' | 'cnc-paint'
    let extDesc = 'Merino 56156 TD Carnaby Wood';
    let intDesc = 'Merino 56156 TD Carnaby Wood';

    // Default thin panels (12mm drawer bottom & 8mm backs) -> 56156 TD Carnaby Wood inside
    if (item.thick === '12mm') {
      faceMode = '56156+liner';
      intDesc = '0.8mm White Liner';
    } else if (item.thick === '8mm') {
      faceMode = '56156+liner';
      intDesc = '0.8mm White Liner';
    }

    // ---- LIVING ----
    if (item.room === 'living') {
      if (lbl === 'LIV-DB-DOOR') {
        thick = over8Ft ? 'HDHMR' : `${T}mm BB`;
        lamKey = '22261-ECRU';
        faceMode = 'ext+56156';
        extDesc = 'Merino 22261 MR+ TM Ecru + 380mm 22107 VL Fluted Band (<=8ft)';
      } else if (lbl === 'LIV-DB-SIDE' || lbl === 'LIV-DB-BACK') {
        faceMode = '56156+liner';
        intDesc = '0.8mm White Liner';
      } else if (lbl.startsWith('LIV-GLS-')) {
        lamKey = '22261-ECRU';
        faceMode = 'ext+56156';
        extDesc = 'Merino 27184 LV Hazel (EB 27184LV)';
        intDesc = 'Merino 27184 LV Hazel';
      } else if (lbl.startsWith('LIV-WAVE-')) {
        thick = 'HDHMR';
        lamKey = '22261-ECRU';
        faceMode = 'ext+56156';
        extDesc = 'Merino 27184 LV Hazel / CNC Wave';
        intDesc = '0.8mm Balancing Liner';
      } else if (lbl === 'LIV-TV-DRW-FRT') {
        thick = `${T}mm BB`;
        lamKey = '22261-ECRU';
        faceMode = 'ext+56156';
        extDesc = 'Merino 22261 MR+ TM Ecru';
      } else if (lbl === 'LIV-TV-TOPBOT' || lbl === 'LIV-TV-CURVETB' || lbl === 'LIV-TV-CURVERIB') {
        lamKey = '22261-ECRU';
        faceMode = 'ext+56156';
        extDesc = 'Merino 22261 MR+ TM Ecru';
      } else if (lbl === 'LIV-TV-DRW-BTM' || lbl.startsWith('LIV-TV-DRW-') || lbl === 'LIV-TV-DIV' || lbl === 'LIV-TV-BACK') {
        lamKey = '56156-TD';
        faceMode = lbl === 'LIV-TV-DIV' ? 'both-56156' : '56156+liner';
      } else if (mod.startsWith('P1-MANDIR')) {
        if (lbl === 'LIV-P1-CORN' || lbl === 'LIV-P1-SHUT' || lbl === 'LIV-P1-GATE' || lbl === 'LIV-P1-PRASAD' || lbl === 'LIV-P1-SIT-TOP' || lbl === 'LIV-P1-SAMAGRI') {
          thick = `${T}mm BB`;
          lamKey = '14661-WALNUT';
          faceMode = 'ext+56156';
          extDesc = 'Merino 14661 Glaston Walnut';
        } else if (lbl === 'LIV-P1-SIDE' || lbl === 'LIV-P1-SIT-LEG' || lbl === 'LIV-P1-BOX-FB') {
          lamKey = '14661-WALNUT';
          faceMode = 'ext+56156';
          extDesc = 'Merino 14661 Glaston Walnut';
        } else {
          lamKey = '56156-TD';
          faceMode = lbl === 'LIV-P1-HORIZ' ? 'both-56156' : '56156+liner';
        }
      } else if (mod.startsWith('W-LEAF-MOON')) {
        lamKey = lbl === 'LIV-LEAF-CRING' ? '56156-TD' : 'CNC-PAINT';
        faceMode = lbl === 'LIV-LEAF-CRING' ? '56156+liner' : 'cnc-paint';
        extDesc = lbl === 'LIV-LEAF-CRING' ? 'Raw/Primer 25mm BWR C-Ring' : 'CNC Routed + Painter Mineral Coats (8 Loose Pcs)';
        intDesc = 'Sealed Primer';
      }
    }

    // ---- KITCHEN ----
    else if (item.room === 'kitchen') {
      if (lbl.includes('-DF') || lbl === 'KIT-B1-SHUTTER-LWR' || lbl === 'KIT-B1-SHUTTER-UPR' || lbl === 'KIT-S1-DOORS' || lbl === 'KIT-W1-DOOR' || /^KIT-L[123]-DOOR/.test(lbl)) {
        thick = `${T}mm BB`;
        lamKey = 'SAGE';
        faceMode = 'ext+56156';
        extDesc = 'Merino 22153 Saga Green (Pg 73)';
      } else if (lbl.startsWith('KIT-G-SHAKER')) {
        thick = `${T}mm BB`;
        lamKey = 'SAGE';
        faceMode = 'ext+56156';
        extDesc = 'Merino 22153 VL Saga Green Vertiline (Pg 52)';
      } else if (lbl === 'KIT-C1-SIDE') {
        lamKey = 'SAGE';
        faceMode = 'ext+56156';
        extDesc = 'Merino 22153 Saga Green (Pg 73)';
      } else if (lbl === 'KIT-C1-TB' || lbl === 'KIT-G-SIDE' || lbl === 'KIT-G-TB' || lbl === 'KIT-W1-SIDE' || lbl === 'KIT-W1-TB' || /^KIT-L[123]-(SIDE|TB)/.test(lbl)) {
        lamKey = '56156-TD';
        faceMode = '56156+liner';
        extDesc = 'Merino 56156 TD Carnaby Wood (Front EB 22153VL)';
        intDesc = '0.8mm White Liner';
      } else {
        // Kitchen Tandem Carcasses, Tandem Base & Back Ply, Under-Sink, Elevator, Back Panels -> 56156 TD Carnaby Wood
        lamKey = '56156-TD';
        faceMode = (lbl.includes('-SHF') || lbl.includes('-TD')) ? 'both-56156' : '56156+liner';
        extDesc = 'Merino 56156 TD Carnaby Wood';
        intDesc = faceMode === 'both-56156' ? 'Merino 56156 TD Carnaby Wood' : '0.8mm White Liner';
      }
    }

    // ---- MASTER BEDROOM ----
    else if (item.room === 'master') {
      if (lbl === 'MB-7-DOORS' || lbl === 'MB-W-CURVE-END') {
        // Full-height >8ft -> Action TESA HDHMR core + 12mm Rose Gold T-strip @ Y=820 so 27164 LV Ballet stays <=8ft (716 + 1816)!
        thick = 'HDHMR';
        lamKey = '27164-BALLET';
        faceMode = 'ext+56156';
        extDesc = 'Merino 27164 LV Ballet (716+1816 <=8ft) + 12mm Brushed Rose Gold T-Strip';
      } else if (lbl === 'MB-M1A-DOOR' || lbl === 'MB-M1C-DRW-FRT' || lbl === 'MB-N1-DRW') {
        thick = `${T}mm BB`;
        lamKey = '27164-BALLET';
        faceMode = 'ext+56156';
        extDesc = 'Merino 27164 LV Ballet (EB 27164LV)';
      } else if (lbl.endsWith('-FRT') || lbl === 'MB-B1-DECK') {
        // Concealed wardrobe drawer facias & hydraulic lift bed decks -> Block Board in 56156 TD Carnaby Wood
        thick = `${T}mm BB`;
        lamKey = '56156-TD';
        faceMode = 'both-56156';
        extDesc = 'Merino 56156 TD Carnaby Wood';
      } else if (lbl === 'MB-B1-SIDE' || lbl === 'MB-B1-HEADFOOT' || lbl === 'MB-N1-TB' || lbl === 'MB-N1-SIDE' || lbl === 'MB-M1C-TB' || lbl === 'MB-M1C-SIDE' || lbl === 'MB-M1B-SIDE' || lbl === 'MB-M1B-TB' || lbl === 'MB-M1A-SIDE') {
        lamKey = '27164-BALLET';
        faceMode = 'ext+56156';
        extDesc = 'Merino 27164 LV Ballet (EB 27164LV)';
      } else if (item.thick === 'HDHMR' || mod.startsWith('MB-H1')) {
        thick = 'HDHMR';
        lamKey = 'CNC-PAINT';
        faceMode = 'cnc-paint';
        extDesc = 'Merino 27247 LV Stone (Arches) / Blush Boucle';
        intDesc = '0.8mm White Liner';
      } else {
        lamKey = '56156-TD';
        faceMode = (lbl.includes('VERT') || lbl.includes('HORIZ') || lbl.includes('SHF') || lbl.includes('PKT') || lbl.includes('DRW') || lbl.includes('PART') || lbl.includes('CROSS')) ? 'both-56156' : '56156+liner';
        extDesc = 'Merino 56156 TD Carnaby Wood';
        intDesc = faceMode === 'both-56156' ? 'Merino 56156 TD Carnaby Wood' : '0.8mm White Liner';
      }
    }

    // ---- BEDROOM 1 (KIDS ROOM — 2-COLOR LAMINATE SPLIT + BLOCK BOARD DOORS/DRAWERS + 56156 TD INSIDE) ----
    else if (item.room === 'bedroom1') {
      if (lbl === 'BR1-W-DOOR' || lbl === 'BR1-M-DOOR') {
        // <= 8ft Dual-tone Fluted Doors -> Block Board pressed in 2-Color Combo
        thick = `${T}mm BB`;
        lamKey = 'BR1-DUAL';
        faceMode = 'ext+56156';
        extDesc = 'Merino 21082 Celestial Blue + 22134 Flamingo Pink Fluted Inlay';
      } else if (lbl === 'BR1-W-SCRIBE') {
        // >8ft tall full-height scribe -> HDHMR
        thick = 'HDHMR';
        lamKey = '21082-BLUE';
        faceMode = 'ext+56156';
        extDesc = 'Merino 21082 Celestial Blue';
      } else if (lbl === 'BR1-W-LOFT' || lbl === 'BR1-C1-DRW-TOP' || lbl === 'BR1-O-DRS-DR' || lbl === 'BR1-WB-FASCIA' || lbl === 'BR1-ACT-WHITEBOARD') {
        thick = `${T}mm BB`;
        lamKey = '21082-BLUE';
        faceMode = 'ext+56156';
        extDesc = 'Merino 21082 Celestial Blue';
      } else if (lbl === 'BR1-WB-BACK') {
        thick = `${T}mm`;
        lamKey = '21082-BLUE';
        faceMode = 'ext+56156';
        extDesc = 'Merino 21082 Celestial Blue (Murphy Alcove)';
      } else if (lbl === 'BR1-WB-LOFT-DR' || lbl === 'BR1-C1-DRW-BTM' || lbl === 'BR1-O-BAY-DR' || lbl === 'BR1-T-TOP' || lbl === 'BR1-T-DRW' || lbl === 'BR1-M-CHEST-DRW' || lbl === 'BR1-BS-ARCH-CROWN' || lbl === 'BR1-BS-GLASS-STILES' || lbl === 'BR1-ACT-CHALK-LEGO') {
        thick = `${T}mm BB`;
        lamKey = '22134-PINK';
        faceMode = 'ext+56156';
        extDesc = 'Merino 22134 Flamingo Pink';
      } else if (lbl === 'BR1-BS-GABLE') {
        thick = `${T}mm BB`;
        lamKey = '22134-PINK';
        faceMode = 'ext+56156';
        extDesc = 'Merino 22134 Flamingo Pink';
      } else if (lbl === 'BR1-SD-FRT') {
        thick = `${T}mm BB`;
        lamKey = 'CHALK-CREAM';
        faceMode = 'ext+56156';
        extDesc = 'Merino 27181 LV Chalky White (EB 27181LV)';
      } else if (lbl === 'BR1-S-PLINTH') {
        lamKey = 'CHALK-CREAM';
        faceMode = '56156+liner';
        extDesc = 'Merino 27181 LV Chalky White';
      } else if (lbl === 'BR1-T-LEG' || lbl === 'BR1-T-SHF' || lbl === 'BR1-S-TOP' || lbl === 'BR1-DM-BAY-OAK-ARCH') {
        thick = `${T}mm BB`;
        lamKey = 'NAT-OAK';
        faceMode = 'ext+56156';
        extDesc = 'Merino 15506 FNW RH Balton Oak Beige (Pg 47)';
      } else if (lbl === 'BR1-WB-SIDE' || lbl === 'BR1-WB-ROOF-SHF') {
        lamKey = 'NAT-OAK';
        faceMode = 'ext+56156';
        extDesc = 'Merino 15506 FNW RH Balton Oak Beige / 56156 TD';
      } else if (item.thick === 'HDHMR') {
        thick = 'HDHMR';
        if (lbl.startsWith('BR1-WB-PRINCESS')) {
          lamKey = 'BR1-DUAL';
          faceMode = 'cnc-paint';
          extDesc = 'CNC Princess Medallions (22134 Pink + 21082 Blue PU)';
          intDesc = 'Primer Sealer';
        } else {
          lamKey = 'CHALK-CREAM';
          faceMode = 'ext+56156';
          extDesc = 'Merino 27181 LV Chalky White (Curved Bay & Entrance Pillar)';
          intDesc = '0.8mm Balancing Liner';
        }
      } else {
        // Wardrobe Carcass, Drawers, Bay Seat Carcass, SE Mirror Carcass, Bookshelf Shelves, Murphy Cot Box -> 56156 TD Carnaby Wood
        lamKey = '56156-TD';
        faceMode = (lbl.includes('SHF') || lbl.includes('DRW') || lbl.includes('VERT') || lbl.includes('HORIZ')) ? 'both-56156' : '56156+liner';
        extDesc = 'Merino 56156 TD Carnaby Wood';
        intDesc = faceMode === 'both-56156' ? 'Merino 56156 TD Carnaby Wood' : '0.8mm White Liner';
      }
    }

    // ---- BEDROOM 2 (PARENT ROOM — 21054 LIGHT BEIGE + 22107 VL FLUTED BAND <=8FT + >8FT HDHMR + 56156 TD INSIDE) ----
    else if (item.room === 'bedroom2') {
      if (lbl === 'BR2-D-DOORS' || lbl === 'BR2-W-CURVE-END' || lbl === 'BR2-F-SCRIBE') {
        thick = 'HDHMR';
        lamKey = 'BR2-BEIGE';
        faceMode = 'ext+56156';
        extDesc = 'Merino 21054 MR+ TM Light Beige (Top/Bot <=8ft) + 22107 VL Fluted Band';
      } else if (lbl === 'BR2-U-DOOR' || lbl === 'BR2-N-TOP') {
        thick = `${T}mm BB`;
        lamKey = 'BR2-BEIGE';
        faceMode = 'ext+56156';
        extDesc = 'Merino 21054 MR+ TM Light Beige (Pg 59)';
      } else if (lbl === 'BR2-DRW-FRT' || lbl === 'BR2-B-DECK') {
        thick = `${T}mm BB`;
        lamKey = '56156-TD';
        faceMode = 'both-56156';
        extDesc = 'Merino 56156 TD Carnaby Wood';
      } else if (lbl === 'BR2-B-SIDE' || lbl === 'BR2-B-HEADFOOT' || lbl === 'BR2-N-SIDE') {
        lamKey = 'BR2-BEIGE';
        faceMode = 'ext+56156';
        extDesc = 'Merino 21054 MR+ TM Light Beige (Pg 59)';
      } else if (lbl === 'BR2-HB-ARCH-HALF') {
        thick = 'HDHMR';
        lamKey = 'BR2-BEIGE';
        faceMode = 'cnc-paint';
        extDesc = 'Merino 21054 MR+ TM Light Beige / Taupe Sand Arch';
        intDesc = '0.8mm White Liner';
      } else {
        lamKey = '56156-TD';
        faceMode = (lbl.includes('VERT') || lbl.includes('HORIZ') || lbl.includes('SHF') || lbl.includes('DRW') || lbl.includes('PART')) ? 'both-56156' : '56156+liner';
        extDesc = 'Merino 56156 TD Carnaby Wood';
        intDesc = faceMode === 'both-56156' ? 'Merino 56156 TD Carnaby Wood' : '0.8mm White Liner';
      }
    }

    const lamMeta = LAMINATE_META[lamKey] || LAMINATE_META['56156-TD'];
    return {
      thick,
      lamKey,
      lamName: lamMeta.name,
      lamShort: lamMeta.short,
      lamHex: lamMeta.hex,
      lamExt: extDesc,
      lamInt: intDesc,
      faceMode,
      elemGroup: resolveElementGroup(item.room, item.mod),
      over8Ft
    };
  }

  // Generate raw catalog of panels with Parametric Gap, Edge-Banding, Material Substrate (BWP/BlockBoard/HDHMR) & Laminate Spec
  function buildRawCatalog(opts = {}) {
    const T = Number(opts.boardThick ?? 19);         // Green Gold BWP structural ply / Block Board thickness (mm)
    const BACK_T = Number(opts.backThick ?? 8);      // Back panel ply thickness (mm)
    const DRW_BTM_T = Number(opts.drwBtmThick ?? 12); // Drawer bottom ply thickness (mm)
    const EB = Number(opts.ebThick ?? 1);            // PVC Edge Banding thickness (mm)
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
      const rawItem = {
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
      };
      Object.assign(rawItem, resolveSpec(rawItem, T));
      items.push(rawItem);
    }

    // Helper: Wardrobe / Cabinet Drawer Box on Telescopic Channels
    function addTelescopicDrawer(room, mod, prefix, count, clearBayW, faciaClearDed, faciaH, runnerD, boxH, boxSideLabel, skipFront = false) {
      const faciaW = r1(clearBayW - faciaClearDed);
      const boxInnerCross = r1(faciaW - TELESCOPIC_GAP - T2);
      const btmW = r1(boxInnerCross + 16);
      const btmD = r1(runnerD - 16);

      if (!skipFront) {
        add(room, mod, `${prefix}-FRT`, `${boxSideLabel} Drawer Facia`, count, `${T}mm BB`, faciaW, faciaH, 2, 2,
          `Bay ${r1(clearBayW)} - ${faciaClearDed} hinge/pull clear; 4mm V-gap; -2mm EB (4E)`, true, `${runnerD}mm Soft-Close Channel`);
      }
      add(room, mod, `${prefix}-SIDE`, `${boxSideLabel} Drawer Box Sides (L/R)`, count * 2, `${T}mm`, runnerD, boxH, 0, 1,
        `Runner ${runnerD}mm length; top -1mm EB; 56156 TD Carnaby Wood inside`, false);
      add(room, mod, `${prefix}-FB`, `${boxSideLabel} Drawer Inner Back & Sub-Front`, count * 2, `${T}mm`, boxInnerCross, boxH, 0, 1,
        `Clear ${faciaW} - 26mm (13x2 channel) - ${T2}mm sides; top -1mm EB; 56156 TD inside`, false);
      add(room, mod, `${prefix}-BTM`, `${boxSideLabel} Drawer Bottom`, count, `${DRW_BTM_T}mm`, btmW, btmD, 0, 0,
        `Inner ${boxInnerCross} + 16mm (8mm dado each side); 56156 TD Carnaby Wood face`, false);
    }

    // Helper: Kitchen 600mm Metal Tandem Bank
    function addKitchenTandemBank(id, W, patFronts, patBackH, runnerD = 600) {
      const mod = `${id} (${W}W Tandem Bank)`;
      const icw = W - T2;
      const sideD = 630;
      add('kitchen', mod, `KIT-${id}-SIDE`, `${id} Carcass Vertical Sides (L/R)`, 2, `${T}mm`, 740, sideD, 0, 1,
        `860 base - 120 plinth = 740 H; Depth 650 - 20 front = 630; 56156 TD inner`, false);
      add('kitchen', mod, `KIT-${id}-BTM`, `${id} Carcass Bottom Panel`, 1, `${T}mm`, icw, sideD, 0, 1,
        `ICW = ${W} - ${T2} = ${icw}; 56156 TD Carnaby Wood top face`, false);
      add('kitchen', mod, `KIT-${id}-RAIL`, `${id} Top Cross Stretchers (Front & Rear)`, 2, `${T}mm`, icw, 100, 0, 1,
        `ICW ${icw}mm span under counter; 56156 TD inner`, false);
      add('kitchen', mod, `KIT-${id}-BACK`, `${id} Carcass Back Panel`, 1, `${BACK_T}mm`, 730, W - 10, 0, 0,
        `Rabbeted back -5mm/side; 56156 TD inner`, false);

      const tdBaseW = icw - TANDEM_BASE_DED;
      const tdBaseD = runnerD - 24;
      const tdBackW = icw - TANDEM_BACK_DED;
      patFronts.forEach((h, i) => {
        const dNum = i + 1;
        const finF = r1(h - 4);
        add('kitchen', mod, `KIT-${id}-DF${dNum}`, `${id} Drawer #${dNum} Front (${h} pitch, 19mm Block Board)`, 1, `${T}mm BB`, r1(W - 4), finF, 2, 2,
          `4mm outer gap (W-4, H-4); Sage Green Ext / 56156 TD Int; -2mm EB`, true, `${runnerD}mm Metal Tandem`);
        add('kitchen', mod, `KIT-${id}-TD${dNum}-BASE`, `${id} Tandem #${dNum} Base Ply`, 1, `${T}mm`, tdBaseD, tdBaseW, 0, 0,
          `Tandem spec: ICW ${icw} - 75mm = ${tdBaseW}W x (${runnerD}-24)D; 56156 TD`, false);
        add('kitchen', mod, `KIT-${id}-TD${dNum}-BK`, `${id} Tandem #${dNum} Back Ply`, 1, `${T}mm`, tdBackW, patBackH[i], 0, 1,
          `Tandem clip spec: ICW ${icw} - 87mm = ${tdBackW}W; 56156 TD`, false);
      });
    }

    // =========================================================================
    // 1. LIVING — TV UNIT & POOJA MANDIR ('living')
    // =========================================================================
    // 1A. DB-HIDDEN (870 x 2560 x 340 behind 1050 MD Door Swing — Doors >8ft -> HDHMR!)
    add('living', 'DB-HIDDEN (870W)', 'LIV-DB-SIDE', 'DB Cabinet Vertical Sides (L/R)', 2, `${T}mm`, 2560, 321, 0, 1, `340 - 19 door = 321 D; 56156 TD inner`);
    add('living', 'DB-HIDDEN (870W)', 'LIV-DB-TB', 'DB Cabinet Top & Bottom', 2, `${T}mm`, 870 - T2, 321, 0, 1, `ICW ${870 - T2}; 56156 TD inner`);
    add('living', 'DB-HIDDEN (870W)', 'LIV-DB-SHF', 'DB Adjustable Interior Shelves', 4, `${T}mm`, 870 - T2 - 1, 290, 0, 1, `ICW - 1mm slip; 56156 TD both sides`);
    add('living', 'DB-HIDDEN (870W)', 'LIV-DB-BACK', 'DB Removable Service Back', 1, `${BACK_T}mm`, 2556, 866, 0, 0, `Service cutout back; 56156 TD inside`);
    add('living', 'DB-HIDDEN (870W)', 'LIV-DB-DOOR', 'DB Full-Height (>8ft) Cream Micro-Fluted Doors [HDHMR]', 2, 'HDHMR', 2556, 431, 2, 2, `2556H > 8ft -> HDHMR anti-warp; 870/2 - 4 = 431W; 22261 Ecru / 56156 TD Int`, true, '110° Hinges + HDHMR Micro-Fluted');

    // 1B. TV-TALL-GLASS (305W / Y600..2560)
    add('living', 'TV-TALL-GLASS (305W / Y600..2560)', 'LIV-GLS-SIDE', '1-Ft Upper Display Vertical Sides (L/R)', 2, `${T}mm`, 1960, 320, 0, 1, `340 - 20 door frame = 320 D; 27104 Hazel seamless`);
    add('living', 'TV-TALL-GLASS (305W / Y600..2560)', 'LIV-GLS-TB', '1-Ft Upper Display Top & Bottom', 2, `${T}mm`, 305 - T2, 320, 0, 1, `ICW ${305 - T2}; 27104 Hazel`);
    add('living', 'TV-TALL-GLASS (305W / Y600..2560)', 'LIV-GLS-BACK', '1-Ft Upper Display Back Panel', 1, `${BACK_T}mm`, 1956, 301, 0, 0, `Seamless Merino 27104 Hazel back + LED groove`);

    // 1C. TV-WAVE BACK WALL (3300 x 1960 CNC HDHMR)
    add('living', 'TV-WAVE-WALL (3300W)', 'LIV-WAVE-BASE', 'TV Unit Wavy Wall Sub-Back Panel (HDHMR)', 3, 'HDHMR', 1960, 1100, 0, 0, `3 equal 1100mm modules framed inside R320 curved border`);
    add('living', 'TV-WAVE-WALL (3300W)', 'LIV-WAVE-CNC', 'TV Unit 3D Wavy CNC Relief Panel (HDHMR)', 3, 'HDHMR', 1960, 1100, 2, 2, `3x 1100W CNC wavy carved HDHMR; -2mm EB`, true);
    add('living', 'TV-WAVE-WALL (3300W)', 'LIV-WAVE-BDR', 'Curved East R320 Arch Border Trim (HDHMR)', 1, 'HDHMR', 2280, 320, 0, 0, `60mm curved arch border CNC-routed in 27104 Hazel`);

    // 1D. TV-FLOATING CREDENZA (3600W x 380H x 420D)
    add('living', 'TV-FLOATING (3600W / 5-Drw)', 'LIV-TV-TOPBOT', 'Floating Credenza 5-Bay Top & Bottom Carcass (3000W)', 2, `${T}mm`, 3000, 401, 0, 1, `420 - 19 front = 401 D; 22261 Ecru Ext / 56156 TD Int`);
    add('living', 'TV-FLOATING (3600W / 5-Drw)', 'LIV-TV-CURVETB', 'Dual-Curved Waterfall End Top/Bot Plates (L/R)', 4, `${T}mm`, 300, 401, 0, 1, `300L (R140) & 300R (R190) curved ends`);
    add('living', 'TV-FLOATING (3600W / 5-Drw)', 'LIV-TV-CURVERIB', 'Dual-Curved End Internal Vertical Ribs (L/R)', 4, `${T}mm`, 380 - T2, 340, 0, 0, `Internal kerf-bend ribs`);
    add('living', 'TV-FLOATING (3600W / 5-Drw)', 'LIV-TV-DIV', 'Credenza Bay End & Internal Dividers', 6, `${T}mm`, 398, 380 - T2, 1, 0, `2 bay ends + 4 dividers; 56156 TD inside`);
    add('living', 'TV-FLOATING (3600W / 5-Drw)', 'LIV-TV-BACK', 'Credenza Recessed Wall-Mount Back', 1, `${BACK_T}mm`, 3000, 376, 0, 0, `French cleat back; 56156 TD inner`);
    const tvBayICW = (3000 - 6 * T) / 5;
    addTelescopicDrawer('living', 'TV-FLOATING (3600W / 5-Drw)', 'LIV-TV-DRW', 5, 600, 4, 344, 350, 260, 'TV Credenza');
    const tvDrwStartIdx = items.length - 4;
    items[tvDrwStartIdx + 2].finL = r1(tvBayICW - TELESCOPIC_GAP - T2);
    items[tvDrwStartIdx + 2].cutL = items[tvDrwStartIdx + 2].finL;
    items[tvDrwStartIdx + 2].gapNote = `Bay ICW ${r1(tvBayICW)} - 26mm runner - ${T2}mm sides; 56156 TD inside`;
    items[tvDrwStartIdx + 3].finL = r1(items[tvDrwStartIdx + 2].finL + 16);
    items[tvDrwStartIdx + 3].cutL = items[tvDrwStartIdx + 3].finL;

    // 1E. POOJA MANDIR P1 (590 W x 2120 H x 580 D -> doors/shutters <=8ft -> Block Board)
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-SIDE', 'Mandir Carcass Vertical Sides (L/R)', 2, `${T}mm`, 2120, 561, 0, 1, `580 - 19 gate = 561 D; 14661 Walnut Ext / 56156 TD Int`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-HORIZ', 'Mandir Fixed Shelves (Base, Tray, Sanctum, Roof)', 5, `${T}mm`, 590 - T2, 560, 0, 1, `ICW ${590 - T2}; 56156 TD Carnaby Wood`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-CORN', 'Mandir Upper Cornice & Mid Fascia [Block Board]', 1, `${T}mm BB`, 552, 193, 2, 2, `19mm BB cornice fascia; 4E 1mm EB`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-SHUT', 'Mandir Lower Mid Concealed Door [Block Board]', 1, `${T}mm BB`, 550, 320, 2, 2, `<=8ft door -> 19mm BB; 4E 1mm EB`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-GATE', 'CNC Lotus-Jaali Bi-Fold Mandir Gate Leaves [Block Board]', 4, `${T}mm BB`, 1056, 136, 2, 2, `1056H <=8ft -> 19mm BB; 552/4 - 2 = 136W; 4E`, true);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-PRASAD', 'Pull-Out Prasad & Aarti Offering Tray [Block Board]', 1, `${T}mm BB`, 516, 500, 2, 2, `ICW 552 - 26 - 10 = 516W`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-SIT-TOP', 'Floor-Supported Pull-Out Sitting Slab [Block Board]', 1, `${T}mm BB`, 520, 516, 2, 2, `4E 1mm EB`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-SIT-LEG', 'Floor-Touching Sitting Table Side Legs (L/R)', 2, `${T}mm`, 520, 420, 2, 1, `Zero-sag load legs`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-SAMAGRI', 'Thin Pull-Out Samagri & Book Tray [Block Board]', 1, `${T}mm BB`, 480, 464, 2, 2, `464W between sitting legs`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-BOX-SIDE', 'Rolling Bottom Storage Box Sides (L/R)', 2, `${T}mm`, 500, 276, 1, 1, `56156 TD inside`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-BOX-FB', 'Rolling Bottom Storage Box Front/Back', 2, `${T}mm`, 464 - T2, 276, 0, 1, `Outer 464 - ${T2} = ${464 - T2}`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-BOX-BTM', 'Rolling Bottom Storage Box Base', 1, `${T}mm`, 500, 464, 0, 1, `Base for caster wheels`);
    add('living', 'P1-MANDIR (590W)', 'LIV-P1-BACK', 'Mandir Structural Back Panel', 1, `${BACK_T}mm`, 2110, 580, 0, 0, `56156 TD inside`);

    // 1F. SOFA BACK WALL — 5 FT BACKLIT 3D LEAF & MOON MURAL (1:1 DXF CNC)
    add('living', 'W-LEAF-MOON (1500x823 DXF)', 'LIV-LEAF-MOON', '00 Moon Base (12mm HDHMR, Pale Travertine Grey)', 1, 'HDHMR', 1420, 710, 0, 0, `12mm HDHMR (SHEET_1_12MM_HDHMR_2440x1220.dxf) — 13x 6mm dowels`);
    add('living', 'W-LEAF-MOON (1500x823 DXF)', 'LIV-LEAF-L3', 'L3 Center Oatmeal Beige Leaf (12mm HDHMR + 6-8mm Spacer)', 1, 'HDHMR', 837, 353, 0, 0, `12mm HDHMR (SHEET_1) — 1 midrib + 4 prs deep 10mm BN grooves`);
    add('living', 'W-LEAF-MOON (1500x823 DXF)', 'LIV-LEAF-L4', 'L4 Right Warm Terracotta Leaf (12mm HDHMR + 8mm Spacer)', 1, 'HDHMR', 778, 227, 0, 0, `12mm HDHMR (SHEET_1) — raised midrib + 2 prs raised ribs`);
    add('living', 'W-LEAF-MOON (1500x823 DXF)', 'LIV-LEAF-L5', 'L5 Hero Roasted Walnut Leaf (12mm HDHMR + 12mm Spacer)', 1, 'HDHMR', 1124, 376, 0, 0, `12mm HDHMR (SHEET_1 + 4x 12mm spacers) — top layer Z=69-71mm`);
    add('living', 'W-LEAF-MOON (1500x823 DXF)', 'LIV-LEAF-L6', 'L6 Lower-Left Muted Rose Clay Leaf (12mm HDHMR + 6-8mm Spacer)', 1, 'HDHMR', 878, 287, 0, 0, `12mm HDHMR (SHEET_1) — 1 midrib + 4 prs deep grooves`);
    add('living', 'W-LEAF-MOON (1500x823 DXF)', 'LIV-LEAF-L1', 'L1 Top-Right Chalky Off-White Leaf (8mm HDHMR, Flush)', 1, 'HDHMR', 520, 194, 0, 0, `8mm HDHMR (SHEET_2_8MM_HDHMR_2440x1220.dxf) — deep 10mm BN grooves`);
    add('living', 'W-LEAF-MOON (1500x823 DXF)', 'LIV-LEAF-L2', 'L2 Upper-Left Pale Sandstone Leaf (8mm HDHMR, Flush)', 1, 'HDHMR', 626, 259, 0, 0, `8mm HDHMR (SHEET_2) — deep 10mm BN grooves`);
    add('living', 'W-LEAF-MOON (1500x823 DXF)', 'LIV-LEAF-L7', 'L7 Bottom Warm Biscuit Sand Leaf (8mm HDHMR, Flush)', 1, 'HDHMR', 533, 178, 0, 0, `8mm HDHMR (SHEET_2) — 1 midrib + 2 prs deep grooves`);
    add('living', 'W-LEAF-MOON (1500x823 DXF)', 'LIV-LEAF-RIBS', '08 Raised Major Vein Ribs (15 pcs glued by CNC Factory)', 15, 'HDHMR', 520, 35, 0, 0, `8mm HDHMR (SHEET_2) — glued onto matching L3..L7 leaves`);
    add('living', 'W-LEAF-MOON (1500x823 DXF)', 'LIV-LEAF-CRING', '09 Rear Floating 25mm BWR Ply C-Ring (40mm wide frame)', 1, `${T}mm`, 1283, 580, 0, 0, `SHEET_3_25MM_BWR_PLY_SUBFRAME.dxf (65mm inset + COB LED arc)`);

    // =========================================================================
    // 2. PARALLEL KITCHEN ('kitchen' — All Interiors 56156 TD; Doors & Drawer Fronts <=8ft -> 19mm Block Board in Sage Green)
    // =========================================================================
    addKitchenTandemBank('T2', 750, [315, 250, 175], [184, 138, 84], 600);
    addKitchenTandemBank('T3', 750, [315, 250, 175], [184, 138, 84], 600);
    addKitchenTandemBank('T4', 700, [315, 250, 175], [184, 138, 84], 600);
    addKitchenTandemBank('T5', 575, [315, 212.5, 212.5], [184, 138, 138], 600);
    addKitchenTandemBank('T6', 575, [315, 250, 175], [184, 138, 84], 600);

    add('kitchen', 'O1/A1 Oven Tower (780W)', 'KIT-A1-BASE-SIDE', 'Oven Base Vertical Carcass Sides', 2, `${T}mm`, 740, 630, 0, 1, `740H x 630D; 56156 TD inner`);
    add('kitchen', 'O1/A1 Oven Tower (780W)', 'KIT-A1-BASE-SHF', 'Oven Base Bottom & Appliance Deck', 2, `${T}mm`, 780 - T2, 630, 0, 1, `ICW ${780 - T2}; 56156 TD inner`);
    add('kitchen', 'O1/A1 Oven Tower (780W)', 'KIT-A1-UP-SIDE', 'Appliance Garage Sides (L/R)', 2, `${T}mm`, 1356, 380, 0, 1, `Y 784..2140 tambour housing; 56156 TD inner`);
    add('kitchen', 'O1/A1 Oven Tower (780W)', 'KIT-A1-UP-TB', 'Appliance Garage Top, Base & Shelf', 3, `${T}mm`, 600 - T2, 360, 0, 1, `600W tambour clear; 56156 TD both sides`);
    add('kitchen', 'O1/A1 Oven Tower (780W)', 'KIT-A1-BACK', 'Oven Tower Full Back Panel', 1, `${BACK_T}mm`, 2130, 770, 0, 0, `Ventilation cutout; 56156 TD inner`);

    add('kitchen', 'B1 Bottle Pull-Out (300W)', 'KIT-B1-SIDE', 'Bottle Pull-Out Carcass Sides', 2, `${T}mm`, 740, 630, 0, 1, `56156 TD inner`);
    add('kitchen', 'B1 Bottle Pull-Out (300W)', 'KIT-B1-BTM', 'Bottle Pull-Out Carcass Bottom', 1, `${T}mm`, 300 - T2, 630, 0, 1, `ICW ${300 - T2}; 56156 TD inner`);
    add('kitchen', 'B1 Bottle Pull-Out (300W)', 'KIT-B1-RAIL', 'Bottle Pull-Out Top Stretchers', 2, `${T}mm`, 300 - T2, 100, 0, 1, `56156 TD inner`);
    add('kitchen', 'B1 Bottle Pull-Out (300W)', 'KIT-B1-SHUTTER-LWR', 'Bottle Pull-Out Lower Drawer Front [Block Board]', 1, `${T}mm BB`, 520, 296, 2, 2, `19mm BB; 300 - 4 = 296W; Sage Green Ext / 56156 TD Int`, true);
    add('kitchen', 'B1 Bottle Pull-Out (300W)', 'KIT-B1-SHUTTER-UPR', 'Bottle Pull-Out Upper Fascia Front [Block Board]', 1, `${T}mm BB`, 296, 212, 2, 2, `19mm BB; Sage Green Ext / 56156 TD Int`, true);

    add('kitchen', 'S1 Under-Sink (700W)', 'KIT-S1-SIDE', 'Sink Unit Carcass Sides', 2, `${T}mm`, 740, 630, 0, 1, `Waterproof Green Gold BWP; 56156 TD inner`);
    add('kitchen', 'S1 Under-Sink (700W)', 'KIT-S1-BTM', 'Sink Unit Bottom Base', 1, `${T}mm`, 700 - T2, 630, 0, 1, `ICW ${700 - T2}; 56156 TD inner`);
    add('kitchen', 'S1 Under-Sink (700W)', 'KIT-S1-RAIL', 'Sink Unit Front/Rear Aluminum-Top Ties', 2, `${T}mm`, 700 - T2, 100, 0, 1, `56156 TD inner`);
    add('kitchen', 'S1 Under-Sink (700W)', 'KIT-S1-DOORS', 'Sink Cabinet Hinged Doors (L/R) [Block Board]', 2, `${T}mm BB`, 736, 346, 2, 2, `<=8ft doors -> 19mm BB; 700/2 - 4 = 346W; Sage Green / 56156 TD`, true);

    add('kitchen', 'C1 Crockery Tower (800W)', 'KIT-C1-SIDE', 'Crockery Tower Vertical Sides', 2, `${T}mm`, 2140, 250, 0, 2, `Sage Green Ext / 56156 TD Int; 2E 1mm EB`);
    add('kitchen', 'C1 Crockery Tower (800W)', 'KIT-C1-TB', 'Crockery Tower Top & Base', 2, `${T}mm`, 800 - T2, 250, 0, 1, `ICW ${800 - T2}; 56156 TD inner`);
    add('kitchen', 'C1 Crockery Tower (800W)', 'KIT-C1-BACK', 'Crockery Display BWP Back', 1, `${BACK_T}mm`, 2130, 790, 0, 0, `56156 TD inner`);

    for (const [id, w] of [['P1', 900], ['P2', 600]]) {
      add('kitchen', `${id} Elevator Cab (${w}W)`, `KIT-${id}-SIDE`, `${id} Carcass Vertical Sides`, 2, `${T}mm`, 786, 360, 0, 1, `380 - 20 door = 360D; 56156 TD inner`);
      add('kitchen', `${id} Elevator Cab (${w}W)`, `KIT-${id}-TB`, `${id} Carcass Top & Bottom`, 2, `${T}mm`, w - T2, 360, 0, 1, `ICW ${w - T2}; 56156 TD inner`);
      add('kitchen', `${id} Elevator Cab (${w}W)`, `KIT-${id}-BACK`, `${id} BWP Back Panel`, 1, `${BACK_T}mm`, 776, w - 10, 0, 0, `56156 TD inner`);
    }

    add('kitchen', 'G1/G2 Fluted + Pull-Down (2x 900W)', 'KIT-G-SIDE', 'G1/G2 Vertical Sides (2 units)', 4, `${T}mm`, 786, 360, 0, 1, `56156 TD inner`);
    add('kitchen', 'G1/G2 Fluted + Pull-Down (2x 900W)', 'KIT-G-TB', 'G1/G2 Top & Bottom (2 units)', 4, `${T}mm`, 900 - T2, 360, 0, 1, `ICW ${900 - T2}; 56156 TD inner`);
    add('kitchen', 'G1/G2 Fluted + Pull-Down (2x 900W)', 'KIT-G-SHAKER-STILE', 'Fluted-Glass Shaker Door Stiles (8x) [Block Board]', 8, `${T}mm BB`, 782, 52, 2, 2, `19mm BB Sage Green frame stiles / 56156 TD inner`, true);
    add('kitchen', 'G1/G2 Fluted + Pull-Down (2x 900W)', 'KIT-G-SHAKER-RAIL', 'Fluted-Glass Shaker Door Rails (8x) [Block Board]', 8, `${T}mm BB`, 342, 52, 2, 2, `19mm BB Sage Green rails / 56156 TD inner`, true);
    add('kitchen', 'G1/G2 Fluted + Pull-Down (2x 900W)', 'KIT-G-BACK', 'G1/G2 Back Panels', 2, `${BACK_T}mm`, 890, 776, 0, 0, `56156 TD inner`);

    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-SIDE', 'W1 Vertical Sides', 2, `${T}mm`, 786, 360, 0, 1, `56156 TD inner`);
    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-TB', 'W1 Top & Bottom', 2, `${T}mm`, 750 - T2, 360, 0, 1, `ICW ${750 - T2}; 56156 TD inner`);
    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-SHF', 'W1 Adjustable Shelves', 2, `${T}mm`, 750 - T2 - 1, 330, 0, 1, `56156 TD both sides`);
    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-DOOR', 'W1 Hinged Shutters (L/R) [Block Board]', 2, `${T}mm BB`, 782, 371, 2, 2, `<=8ft doors -> 19mm BB; Merino Sage Green / 56156 TD`, true);
    add('kitchen', 'W1 Wall Cabinet (750W)', 'KIT-W1-BACK', 'W1 Back Panel', 1, `${BACK_T}mm`, 776, 740, 0, 0, `56156 TD inner`);

    for (const [id, qty, w] of [['L1', 5, 620], ['L2', 2, 715], ['L3', 1, 700]]) {
      const loftBoxD = id === 'L1' ? 360 : 580;
      add('kitchen', `${id} Lofts (${qty}x ${w}W Sage Green ${id === 'L1' ? '380D' : '600D'})`, `KIT-${id}-SIDE`, `${id} Loft Sides`, qty * 2, `${T}mm`, 640, loftBoxD, 0, 1, `56156 TD inner`);
      add('kitchen', `${id} Lofts (${qty}x ${w}W Sage Green ${id === 'L1' ? '380D' : '600D'})`, `KIT-${id}-TB`, `${id} Loft Top & Bottom`, qty * 2, `${T}mm`, w - T2, loftBoxD, 0, 1, `ICW ${w - T2}; 56156 TD inner`);
      add('kitchen', `${id} Lofts (${qty}x ${w}W Sage Green ${id === 'L1' ? '380D' : '600D'})`, `KIT-${id}-DOOR`, `${id} Loft Shutters (Sage Green) [Block Board]`, qty, `${T}mm BB`, 636, w - 4, 2, 2, `<=8ft loft shutters -> 19mm BB; Sage Green Ext / 56156 TD Int`, true);
      add('kitchen', `${id} Lofts (${qty}x ${w}W Sage Green ${id === 'L1' ? '380D' : '600D'})`, `KIT-${id}-BACK`, `${id} Loft Backs`, qty, `${BACK_T}mm`, w - 10, 630, 0, 0, `56156 TD inner`);
    }

    // =========================================================================
    // 3. MASTER BEDROOM ('master' — Full-Height Doors >8ft -> HDHMR; Drawers/Bed Decks -> Block Board; Carcasses/Inner -> 56156 TD)
    // =========================================================================
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-PLINTH', 'Wardrobe Plinth Box Ribs (Front/Back)', 2, `${T}mm`, 2850, 102, 0, 0, `101.6 skirting plinth`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-PLINTH-R', 'Wardrobe Plinth Cross Dividers', 5, `${T}mm`, 510, 102, 0, 0, `Aligned under 5 vertical gables`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-VERT', 'Wardrobe Vertical Partition Gables', 5, `${T}mm`, 2548, 550, 0, 1, `550 carcass + 20 door = 570D; 56156 TD Carnaby Wood`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-HORIZ-758', 'W1..W3 Horizontal Base/Cap/Loft/Roof', 12, `${T}mm`, 758, 550, 0, 1, `3 bays x 4 panels = 12x; 56156 TD both sides`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-HORIZ-481', 'W4 Narrow Bay Base/Cap/Loft/Roof', 4, `${T}mm`, 481, 550, 0, 1, `481mm W4 bay; 56156 TD both sides`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-SHF-W1', 'W1 Outer Bay Adjustable Shelves', 3, `${T}mm`, 757, 480, 0, 1, `56156 TD both sides`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-SHF-W4', 'W4 Shelves Right of 150 Pocket', 3, `${T}mm`, 312, 480, 0, 1, `481 - 150 - 19 = 312W; 56156 TD both sides`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W4-PKT-DIV', 'W4 Internal Side-Pocket Divider', 1, `${T}mm`, 1450, 520, 0, 1, `56156 TD both sides`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W4-PKT-SHF', 'W4 Side-Pocket Shelves', 2, `${T}mm`, 510, 150, 1, 0, `56156 TD both sides`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-BACK-758', 'W1..W3 Bay Back Panels', 3, `${BACK_T}mm`, 2548, 777, 0, 0, `56156 TD Carnaby Wood inner`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-BACK-481', 'W4 Bay Back Panel', 1, `${BACK_T}mm`, 2548, 500, 0, 0, `56156 TD Carnaby Wood inner`);
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-7-DOORS', '7 Full-Height Seamless Doors w/ 12mm Rose Gold T-Strip @ Y=820 [Action TESA HDHMR]', 7, 'HDHMR', 2544, 403, 2, 2, `2544H HDHMR; laminated <=8ft via 716mm bot + 12mm Rose Gold T-Inlay Strip + 1816mm top Merino 27164 LV Ballet / 56156 TD Int`, true, 'HDHMR + 27164 LV + Rose Gold Strip');
    add('master', 'MB-W1..W4 Wardrobe (2850W)', 'MB-W-CURVE-END', 'Full-Height Curved Bullnose Return w/ Rose Gold Strip @ Y=820 (R=180) [HDHMR]', 2, 'HDHMR', 2400, 180, 2, 2, `27164 LV Ballet curved R=180 return + Rose Gold T-strip @ Y=820`, true);

    addTelescopicDrawer('master', 'MB-C1..C4 Drawers (18x Concealed Hettich)', 'MB-DRW-LG', 14, 758, 38, 203.2, 480, 152, 'W1-W3 Bay (19mm BB Front / 56156 TD)');
    addTelescopicDrawer('master', 'MB-C1..C4 Drawers (18x Concealed Hettich)', 'MB-DRW-SM', 4, 481, 38, 203.2, 480, 152, 'W4 Bay (19mm BB Front / 56156 TD)');

    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-SIDE', 'Curved-Corner Storage Bed Side Aprons (L/R)', 2, `${T}mm`, 2050, 270, 0, 1, `27164 LV Ballet Ext / 56156 TD Bed Inner`);
    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-HEADFOOT', 'Storage Bed Head & Foot Planks', 2, `${T}mm`, 1892, 270, 0, 1, `1930 - ${T2} = ${1892}; 27164 Ballet Ext / 56156 TD Inner`);
    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-PART', 'Under-Bed Longitudinal Dividers (Bed Inner)', 2, `${T}mm`, 2012, 240, 0, 0, `56156 TD Carnaby Wood inside bed box`);
    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-CROSS', 'Under-Bed Cross Partition (Bed Inner)', 1, `${T}mm`, 1892, 240, 0, 0, `56156 TD Carnaby Wood inside bed box`);
    add('master', 'MB-B1 Hydraulic Bed', 'MB-B1-DECK', 'Hydraulic Mattress Lifting Deck [Block Board]', 2, `${T}mm BB`, 1930, 1025, 2, 2, `19mm BB split pair in 56156 TD Carnaby Wood (bed inner)`);

    add('master', 'MB-H1 Blush Headboard & 3+3 Stucco Arches (HDHMR)', 'MB-H1-ROUND-FRM', 'Curved-Shoulder Headboard Frame & Blush Pad (2-Pc, R=260)', 2, 'HDHMR', 1091, 1070, 2, 2, `2181.2W x 1070H + Dusty Blush Boucle`, true);
    add('master', 'MB-H1 Blush Headboard & 3+3 Stucco Arches (HDHMR)', 'MB-N1-ARCH-COL', 'Bedside 3-Stacked Backlit Stucco Arch Panel', 1, 'HDHMR', 2110, 250, 2, 2, `3 stacked 170x310 niches above N1`, true);
    add('master', 'MB-H1 Blush Headboard & 3+3 Stucco Arches (HDHMR)', 'MB-H1-ARCH-L', 'Bed-Rest Left Backlit Stucco Arch Panel', 1, 'HDHMR', 1230, 724, 2, 2, `Warm textured stucco (#dfd3c3)`, true);
    add('master', 'MB-H1 Blush Headboard & 3+3 Stucco Arches (HDHMR)', 'MB-H1-ARCH-C', 'Bed-Rest Center Backlit Stucco Arch Panel', 1, 'HDHMR', 1230, 724, 2, 2, `Warm crown LED arch`, true);
    add('master', 'MB-H1 Blush Headboard & 3+3 Stucco Arches (HDHMR)', 'MB-H1-ARCH-R', 'Bed-Rest Right Backlit Stucco Arch Panel', 1, 'HDHMR', 1230, 724, 2, 2, `Warm crown LED arch`, true);
    add('master', 'MB-H1 Blush Headboard & 3+3 Stucco Arches (HDHMR)', 'MB-H1-ARCH-BK', 'Above-Bed Warm Stucco Rear Backing Pair', 2, 'HDHMR', 1230, 1091, 0, 0, `LED wire-groove backing`);
    add('master', 'MB-H1 Blush Headboard & 3+3 Stucco Arches (HDHMR)', 'MB-N1-ARCH-BK', 'Bedside 3-Arch Wall Rear Backing', 1, 'HDHMR', 2110, 250, 0, 0, `LED wire-groove backing`);

    add('master', 'MB-N1 Floating Bedside (250W)', 'MB-N1-TB', 'Floating Bedside Top & Bottom', 2, `${T}mm`, 400, 250, 2, 1, `27164 LV Ballet Ext / 56156 TD Int`);
    add('master', 'MB-N1 Floating Bedside (250W)', 'MB-N1-SIDE', 'Floating Bedside Vertical Sides', 2, `${T}mm`, 400, 122, 0, 1, `160 - ${T2} = 122; 27164 Ballet / 56156 TD`);
    add('master', 'MB-N1 Floating Bedside (250W)', 'MB-N1-DRW', 'Floating Bedside Drawer Front [Block Board]', 1, `${T}mm BB`, 242, 148, 2, 2, `19mm BB drawer front; 27164 Ballet / 56156 TD Int`, true);

    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-TB', 'Dresser Knee-Height Drawer Top & Bottom', 2, `${T}mm`, 900, 400, 2, 1, `27164 LV Ballet Ext / 56156 TD Int`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-SIDE', 'Dresser Drawer Carcass Sides', 2, `${T}mm`, 380, 102, 0, 1, `27164 Ballet / 56156 TD Int`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-DRW-FRT', 'Full-Width Floating Dresser Drawer Front [Block Board]', 1, `${T}mm BB`, 894, 134, 2, 2, `19mm BB; 27164 Ballet / 56156 TD Int`, true);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-DRW-BOX', 'Dresser Drawer Box Inner F/B', 2, `${T}mm`, 798, 86, 0, 1, `56156 TD Carnaby Wood`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-DRW-SD', 'Dresser Drawer Box Sides', 2, `${T}mm`, 320, 86, 0, 1, `56156 TD Carnaby Wood`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1C-DRW-BTM', 'Dresser Drawer Bottom', 1, `${DRW_BTM_T}mm`, 814, 304, 0, 0, `56156 TD Carnaby Wood`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1A-SIDE', 'Wavy Mirror Display Niche Sides (600W)', 2, `${T}mm`, 1770, 199, 0, 1, `27164 Ballet / 56156 TD Int`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1A-SHF', 'Wavy Mirror Illuminated Niche Shelves (6x)', 6, `${T}mm`, 562, 169, 0, 1, `56156 TD both sides`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1A-DOOR', 'Organic Wavy Mirror Door Backing [Block Board]', 1, `${T}mm BB`, 1768, 562, 2, 2, `<=8ft door -> 19mm BB; 27164 Ballet / 56156 TD`, true);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1B-SIDE', 'Arch-Top Curved Glass Tower Sides (300W x 400D)', 2, `${T}mm`, 1860, 399, 0, 1, `27164 Ballet / 56156 TD storage behind Saint-Gobain curved glass`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1B-TB', 'Arch-Top Curved Glass Tower Base, Mid Divider & Crown (6-Tier Back Storage)', 3, `${T}mm`, 399, 262, 1, 0, `27164 Ballet / 56156 TD storage behind curved R=132 Arch Glass`);
    add('master', 'MB-M1 Floating Dresser (900W)', 'MB-M1-BACK', 'Dresser Full Back Panels (600 + 300)', 1, `${BACK_T}mm`, 1860, 890, 0, 0, `56156 TD Carnaby Wood`);

    // =========================================================================
    // 4. BEDROOM 1 — KIDS ROOM ('bedroom1' — 2-Color Laminate Combo Split; <=8ft Doors/Drawers -> 19mm Block Board; Inner -> 56156 TD)
    // =========================================================================
    const br1Icw = 880 - T2; // 842 mm
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-PLINTH', 'Wardrobe Plinth Front/Back + Cross Ribs', 2, `${T}mm`, 880, 102, 0, 0, `101.6 skirting plinth`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-VERT', 'Wardrobe Full-Height Carcass Sides (L/R)', 2, `${T}mm`, 2588, 610, 0, 1, `2588.4H; 56156 TD Carnaby Wood inside`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-HORIZ', 'Wardrobe Base, Drw Cap, Loft Shelf & Roof', 4, `${T}mm`, br1Icw, 590, 0, 1, `ICW ${br1Icw}; 56156 TD both sides`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-SHF', 'Wardrobe Storage Shelves (Above Drawers)', 2, `${T}mm`, br1Icw - 1, 500, 0, 1, `56156 TD both sides`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-SCRIBE', 'Full-Height (>8ft) Murphy & Margin Scribes (2x 40W) [HDHMR]', 2, 'HDHMR', 2690, 40, 2, 2, `2690H > 8ft -> HDHMR; 21082 Celestial Blue`, true);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-BACK', 'Wardrobe Back Panel', 1, `${BACK_T}mm`, 2588, 872, 0, 0, `56156 TD Carnaby Wood inside`);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-LOFT', 'W1 Upper 2 Loft Shutters [Block Board — 21082 Blue]', 2, `${T}mm BB`, 576, 436, 2, 2, `<=8ft shutters -> 19mm BB; 21082 Celestial Blue / 56156 TD`, true, '110° Hinges + Blue Fluting');
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-W-DOOR', 'W1 Main Hinged Doors [Block Board — 2-Color Blue+Pink]', 2, `${T}mm BB`, 1518, 436, 2, 2, `1518H <= 8ft -> 19mm BB; Dual-Tone 21082 Blue + 22134 Pink / 56156 TD`, true, 'Brass Handles + Dual Fluting');
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-C1-DRW-TOP', 'W1 Upper External Drawer Front [Block Board — 21082 Blue]', 1, `${T}mm BB`, 876, 220, 2, 2, `19mm BB; 21082 Celestial Blue Ext / 56156 TD Int`, true);
    add('bedroom1', 'BR1-W Wardrobe (880W)', 'BR1-C1-DRW-BTM', 'W1 Lower External Drawer Front [Block Board — 22134 Pink]', 1, `${T}mm BB`, 876, 220, 2, 2, `19mm BB; 22134 Flamingo Pink Ext / 56156 TD Int`, true);
    addTelescopicDrawer('bedroom1', 'BR1-C1 External Drawers (2x)', 'BR1-DRW-BOX', 2, br1Icw, 40, 220, 508, 169, 'BR1 Wardrobe External Box (56156 TD)', true);

    // BR1 Murphy Wall-Bed Cabinet
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-SIDE', 'Murphy Tower Vertical Sides [Natural Oak]', 2, `${T}mm`, 2690, 740, 0, 1, `Natural Oak Ext / 56156 TD Int`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-ROOF-SHF', 'Murphy Top Roof & Loft Bottom Deck [Natural Oak]', 2, `${T}mm`, 1462, 740, 0, 1, `Natural Oak Ext / 56156 TD Int`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-BACK', 'Murphy Structural Back (2x2 Jointed) [21082 Blue Alcove]', 4, `${T}mm`, 1345, Math.round((1500 - T2) / 2), 0, 0, `21082 Celestial Blue Alcove`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-FASCIA', 'Murphy Flush Folding Fascia (2-Pc) [Block Board — 21082 Blue]', 2, `${T}mm BB`, 1950, 649, 2, 2, `<=8ft -> 19mm BB; 21082 Blue Ext / 56156 TD Int`, true);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-PRINCESS-MEDALLIONS', 'Murphy Princess Round-Round CNC Arch Overlays [HDHMR]', 2, 'HDHMR', 1770, 575, 2, 2, `CNC scalloped arch in 22134 Pink & 21082 Blue`, true);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-PRINCESS-ALCOVE', 'Murphy Inner Princess Cloud Wing Rings [HDHMR]', 1, 'HDHMR', 1200, 1180, 2, 2, `22134 Pink / 21082 Blue + Tiara`, true);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-COT-SD', 'Murphy Cot Frame Long Rails (L/R)', 2, `${T}mm`, 1950, 290, 0, 1, `56156 TD Carnaby Wood inside`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-COT-FB', 'Murphy Cot Frame Head/Foot + Deck', 2, `${T}mm`, 1262, 290, 0, 1, `56156 TD Carnaby Wood inside`);
    add('bedroom1', 'BR1-WB Murphy Cabinet (1500W)', 'BR1-WB-LOFT-DR', 'Murphy Upper 4 Loft Shutters [Block Board — 22134 Pink]', 4, `${T}mm BB`, 576, 371, 2, 2, `<=8ft shutters -> 19mm BB; 22134 Flamingo Pink / 56156 TD`, true, 'Brass Knobs + Pink Fluting');
    add('bedroom1', 'BR1-DM Curvy HDHMR Dummies (Entrance, Study & Bay)', 'BR1-DM-ENT-PILLAR', 'Entrance-Side Thick Curved Cream Dummy Pillar [HDHMR]', 2, 'HDHMR', 2400, 731, 2, 2, `Chalk-Cream Micro-Fluted 160W x 731D`, true);

    // BR1 Vastu East Window Wall (3550W)
    add('bedroom1', 'BR1-T NE Study Desk (875W)', 'BR1-T-TOP', 'Vastu NE Study Desk Top [Block Board — 22134 Pink]', 1, `${T}mm BB`, 875, 550, 2, 2, `19mm BB; 22134 Flamingo Pink / 56156 TD under`, true);
    add('bedroom1', 'BR1-T NE Study Desk (875W)', 'BR1-T-LEG', 'Study Desk L/R End Gables [Block Board — Natural Oak]', 2, `${T}mm BB`, 725, 550, 0, 2, `19mm BB; Natural Oak both sides`, true);
    add('bedroom1', 'BR1-T NE Study Desk (875W)', 'BR1-T-DRW', 'Under-Desk Stationery Drawer Front [Block Board — 22134 Pink]', 1, `${T}mm BB`, 839, 110, 2, 2, `19mm BB; 22134 Flamingo Pink / 56156 TD Int`, true);
    add('bedroom1', 'BR1-T NE Study Desk (875W)', 'BR1-T-SHF', 'Study Open Floating Display Shelf [Block Board — Natural Oak]', 1, `${T}mm BB`, 835, 220, 2, 2, `19mm BB; Natural Oak LED ledge`, true);
    add('bedroom1', 'BR1-DM Curvy HDHMR Dummies (Entrance, Study & Bay)', 'BR1-DM-BAY-OAK-ARCH', 'Bay Inner Natural Oak Curved Arch Sleeve & Book Nook', 2, `${T}mm BB`, 1620, 472, 2, 2, `Natural Oak curved bay lining + illuminated cubbies`, true);
    add('bedroom1', 'BR1-DM Curvy HDHMR Dummies (Entrance, Study & Bay)', 'BR1-DM-BAY-CURVE-HDR', 'Bay Window Curved Arch Top Header [HDHMR Chalk]', 1, 'HDHMR', 1675, 450, 2, 2, `Reduced 45mm Chalk Cream curve`, true);
    add('bedroom1', 'BR1-DM Curvy HDHMR Dummies (Entrance, Study & Bay)', 'BR1-DM-BAY-CURVE-LEG', 'Bay Window Vertical Jamb Trims [HDHMR Chalk]', 2, 'HDHMR', 1225, 45, 2, 2, `45W front fascia strips`, true);
    add('bedroom1', 'BR1-DM Curvy HDHMR Dummies (Entrance, Study & Bay)', 'BR1-DM-BAY-PIER', 'Bay Seamless Slim Return Jamb Piers [HDHMR Chalk]', 2, 'HDHMR', 1675, 476, 2, 2, `Down-to-seat return piers`, true);

    add('bedroom1', 'BR1-S Bay Window Seat (1675W)', 'BR1-S-TOP', 'Bay Window Seat Bench Top [Block Board — Natural Oak]', 1, `${T}mm BB`, 1675, 500, 2, 1, `19mm BB; Natural Oak Ext / 56156 TD Int`);
    add('bedroom1', 'BR1-S Bay Window Seat (1675W)', 'BR1-S-VERT', 'Bay Seat End Sides & Center Divider', 3, `${T}mm`, 499, 332, 0, 1, `56156 TD Carnaby Wood inside`);
    add('bedroom1', 'BR1-S Bay Window Seat (1675W)', 'BR1-S-PLINTH', 'Bay Seat Recessed Plinth [Chalk Cream]', 2, `${T}mm`, 1675, 80, 0, 0, `80mm base`);
    addTelescopicDrawer('bedroom1', 'BR1-S Bay Window Seat (1675W)', 'BR1-SD', 2, 809.5, 2, 290, 400, 239, 'Window Seat [Block Board Chalk / 56156 TD Box]');

    add('bedroom1', 'BR1-M SE Mirror Cab (1000W)', 'BR1-M-SIDE', 'South-East Mirror & Chest Tower Vertical Sides', 2, `${T}mm`, 2092, 400, 0, 1, `1000W SE corner; 56156 TD Carnaby Wood inside`);
    add('bedroom1', 'BR1-M SE Mirror Cab (1000W)', 'BR1-M-SHF', 'Mirror Tower Storage Shelves (5x)', 5, `${T}mm`, 1000 - T2, 370, 0, 1, `56156 TD both sides`);
    add('bedroom1', 'BR1-M SE Mirror Cab (1000W)', 'BR1-M-CHEST-DRW', 'SE Tower 3-Tier Chest Drawers [Block Board — 22134 Pink]', 3, `${T}mm BB`, 980, 240, 2, 2, `19mm BB; 22134 Flamingo Pink / 56156 TD Int + Blue Star Knobs`, true);
    add('bedroom1', 'BR1-M SE Mirror Cab (1000W)', 'BR1-M-DOOR', 'SE Active Mirror Door + Corner Panel [Block Board — 2-Color Blue+Pink]', 2, `${T}mm BB`, 1317, 636, 2, 2, `1317H <= 8ft -> 19mm BB; 21082 Blue + 22134 Pink fluted face / 56156 TD`, true);
    add('bedroom1', 'BR1-M SE Mirror Cab (1000W)', 'BR1-M-BACK', 'Mirror Tower Back', 1, `${BACK_T}mm`, 2092, 992, 0, 0, `56156 TD Carnaby Wood inside`);

    add('bedroom1', 'BR1-BS South-Wall Pink Arch Bookshelf (420W)', 'BR1-BS-GABLE', 'Bookshelf Sides [Block Board — 22134 Pink]', 2, `${T}mm BB`, 2400, 340, 2, 2, `<=8ft main body (2400H + 210 crown); 22134 Pink / 56156 TD Int`, true);
    add('bedroom1', 'BR1-BS South-Wall Pink Arch Bookshelf (420W)', 'BR1-BS-SHF', 'Bookshelf Interior Shelves & Plinth (7x)', 7, `${T}mm`, 384, 314, 0, 1, `56156 TD Carnaby Wood inside`);
    add('bedroom1', 'BR1-BS South-Wall Pink Arch Bookshelf (420W)', 'BR1-BS-ARCH-CROWN', 'Bookshelf Top Arch Cutout Fascia & Cornice [Block Board — 22134 Pink]', 2, `${T}mm BB`, 550, 444, 2, 2, `22134 Flamingo Pink R=156 open top arch`, true);
    add('bedroom1', 'BR1-BS South-Wall Pink Arch Bookshelf (420W)', 'BR1-BS-GLASS-STILES', 'Middle & Lower Shaker Glass Door Frames [Block Board — 22134 Pink]', 4, `${T}mm BB`, 1000, 48, 2, 2, `22134 Flamingo Pink stiles/rails w/ 6mm glass`, true);

    add('bedroom1', 'BR1-O Rectangular Bay & Dresser Loft (2675W)', 'BR1-O-BAY-TB', 'Bay Rectangular Loft Top & Bottom (1675W)', 2, `${T}mm`, 1675, 400, 0, 1, `56156 TD Carnaby Wood inside`);
    add('bedroom1', 'BR1-O Rectangular Bay & Dresser Loft (2675W)', 'BR1-O-DRS-TB', 'Dresser Rectangular Loft Top & Bottom (1000W)', 2, `${T}mm`, 1000, 400, 0, 1, `56156 TD Carnaby Wood inside`);
    add('bedroom1', 'BR1-O Rectangular Bay & Dresser Loft (2675W)', 'BR1-O-DIV', 'Rectangular Loft Vertical Dividers', 6, `${T}mm`, 542, 400, 0, 1, `56156 TD both sides`);
    add('bedroom1', 'BR1-O Rectangular Bay & Dresser Loft (2675W)', 'BR1-O-BAY-DR', 'Bay Rectangular Loft Shutters (3x554W) [Block Board — 22134 Pink]', 3, `${T}mm BB`, 576, 554, 2, 2, `<=8ft loft shutters -> 19mm BB; 22134 Pink / 56156 TD`, true);
    add('bedroom1', 'BR1-O Rectangular Bay & Dresser Loft (2675W)', 'BR1-O-DRS-DR', 'SE Dresser Loft Shutters (2x496W) [Block Board — 21082 Blue]', 2, `${T}mm BB`, 576, 496, 2, 2, `<=8ft loft shutters -> 19mm BB; 21082 Blue / 56156 TD`, true);

    add('bedroom1', 'BR1-ACT North Kids Activity Wall (Trio)', 'BR1-ACT-WHITEBOARD', 'Magnetic Whiteboard Framed Backing [Block Board — 21082 Blue]', 1, `${T}mm BB`, 720, 560, 2, 2, `21082 Celestial Blue border frame`, true);
    add('bedroom1', 'BR1-ACT North Kids Activity Wall (Trio)', 'BR1-ACT-CHALK-LEGO', 'Flamingo Arch Chalkboard & LEGO Panel Backings [Block Board — 22134 Pink]', 2, `${T}mm BB`, 720, 540, 2, 2, `22134 Flamingo Pink arched chalkboard & LEGO base`, true);

    // =========================================================================
    // 5. BEDROOM 2 — PARENT ROOM ('bedroom2' — Full-Height Doors >8ft -> HDHMR; Drawers/Pocket Door/Bed Deck -> Block Board; Inner -> 56156 TD)
    // =========================================================================
    const br2Bay = r1((2220 - 4 * T) / 3); // 714.7 mm
    const br2PocketRightW = r1(br2Bay - 150 - T);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-PLINTH', 'Wardrobe Plinth Base Front/Back', 2, `${T}mm`, 2220, 102, 0, 0, `101.6 skirting plinth`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-VERT', 'Full Vertical Carcass Partitions', 3, `${T}mm`, 2588, 610, 0, 1, `56156 TD Carnaby Wood inside`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-END-L', 'Pocket-Side Lower & Upper End Gables', 1, `${T}mm`, 998, 610, 0, 1, `56156 TD Carnaby Wood inside`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-END-UP', 'Pocket-Side Upper Loft End Gable', 1, `${T}mm`, 341, 610, 0, 1, `56156 TD Carnaby Wood inside`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-HORIZ', 'Bay Horizontal Base, Drw Cap, Loft & Roof', 12, `${T}mm`, br2Bay, 592, 0, 1, `Clear bay ${br2Bay}mm; 56156 TD both sides`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-SHF-C3', 'Right Bay W3 Adjustable Shelves', 3, `${T}mm`, br2Bay - 1, 500, 0, 1, `56156 TD both sides`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-SHF-PKT', 'W1 Shelves Adjacent to U-Pocket', 3, `${T}mm`, br2PocketRightW - 1, 500, 0, 1, `56156 TD both sides`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-W-BACK', 'Wardrobe 3-Bay BWP Back Panels', 3, `${BACK_T}mm`, 2588, 733, 0, 0, `56156 TD Carnaby Wood inside`);
    add('bedroom2', 'BR2-W1..3 Wardrobe (2220W)', 'BR2-D-DOORS', 'Wardrobe Full-Height (>8ft) Doors (6x) [HDHMR]', 6, 'HDHMR', 2584, 366, 2, 2, `2584H > 8ft -> HDHMR anti-warp; Warm Beige Ext / 56156 TD Int`, true);
    add('bedroom2', 'BR2-U/F Pocket & Scribe', 'BR2-U-DIV', 'Used-Clothes Pocket Internal Divider', 1, `${T}mm`, 1400, 565, 0, 1, `56156 TD both sides`);
    add('bedroom2', 'BR2-U/F Pocket & Scribe', 'BR2-U-DOOR', 'Flush Side-Opening Pocket Shutter [Block Board]', 1, `${T}mm BB`, 1250, 375, 2, 2, `1250H <= 8ft -> 19mm BB; Warm Beige Ext / 56156 TD Int`, true);
    add('bedroom2', 'BR2-U/F Pocket & Scribe', 'BR2-W-CURVE-END', 'Full-Height Wardrobe Curved End (R=200) [HDHMR]', 2, 'HDHMR', 2400, 200, 2, 2, `Warm Beige Merino R=200 up to 2690 FC`, true);
    add('bedroom2', 'BR2-U/F Pocket & Scribe', 'BR2-F-SCRIBE', 'Full-Height (>8ft) West Scribe Filler (80W) [HDHMR]', 1, 'HDHMR', 2690, 80, 2, 2, `2690H > 8ft -> HDHMR; Warm Beige`, true);
    addTelescopicDrawer('bedroom2', 'BR2-C1..C3 Drawers (13x)', 'BR2-DRW', 13, br2Bay, 40, 203.2, 508, 152, 'BR2 Wardrobe (19mm BB Front / 56156 TD)');

    add('bedroom2', 'BR2-B Parent Storage Bed (1630W)', 'BR2-B-SIDE', 'Storage Bed Side Aprons (Warm Beige / 56156 TD Int)', 2, `${T}mm`, 2100, 300, 0, 1, `Warm Parent Beige Ext / 56156 TD Bed Inner`);
    add('bedroom2', 'BR2-B Parent Storage Bed (1630W)', 'BR2-B-HEADFOOT', 'Storage Bed Head & Foot Planks', 2, `${T}mm`, 1630 - T2, 300, 0, 1, `Warm Parent Beige Ext / 56156 TD Bed Inner`);
    add('bedroom2', 'BR2-B Parent Storage Bed (1630W)', 'BR2-B-PART', 'Under-Bed Center Partition (Bed Inner)', 1, `${T}mm`, 2062, 285, 0, 0, `56156 TD Carnaby Wood inside bed box`);
    add('bedroom2', 'BR2-B Parent Storage Bed (1630W)', 'BR2-B-DECK', 'Hydraulic Mattress Deck (Split Pair) [Block Board]', 2, `${T}mm BB`, 1630, 1050, 2, 2, `19mm BB in 56156 TD Carnaby Wood inside bed`);
    add('bedroom2', 'BR2-HB Arch Headboard', 'BR2-HB-ARCH-HALF', 'Rounded Arch CNC Base Panels (Left/Right Half) [HDHMR]', 2, 'HDHMR', 2400, 915, 2, 2, `1830W x 2400H Warm Beige arch`, true);
    add('bedroom2', 'BR2-N Bedside (360W)', 'BR2-N-TOP', 'Floating Bedside Top & Base [Block Board]', 2, `${T}mm BB`, 380, 360, 2, 2, `Warm Beige / 56156 TD Int`, true);
    add('bedroom2', 'BR2-N Bedside (360W)', 'BR2-N-SIDE', 'Floating Bedside Box Sides & Front', 4, `${T}mm`, 360, 152, 0, 1, `Warm Beige / 56156 TD Int`);

    return items;
  }

  // =========================================================================
  // ZERO-WASTE 2D GUILLOTINE SHEET NESTING OPTIMIZER
  // Respects Laminate-First Pressing: pieces only nest onto sheets with identical Laminate & Core Material!
  // =========================================================================
  function expandPiecesForPacking(catalogItems, thickFilter, options = {}) {
    const { allowAllRotate = false } = options;
    const pieces = [];
    for (const item of catalogItems) {
      if (item.thick !== thickFilter) continue;
      for (let q = 1; q <= item.qty; q++) {
        const rawA = Math.max(item.cutL, item.cutW);
        const rawB = Math.min(item.cutL, item.cutW);
        pieces.push({
          uid: item.qty > 1 ? `${item.label}#${q}` : item.label,
          baseLabel: item.label,
          room: item.room,
          roomName: item.roomName,
          mod: item.mod,
          elemGroup: item.elemGroup,
          name: item.name,
          thick: item.thick,
          lamKey: item.lamKey,
          lamShort: item.lamShort,
          lamName: item.lamName,
          lamHex: item.lamHex,
          faceMode: item.faceMode,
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
      const rw = rect.w - pw - k;
      const bh = rect.h - ph - k;
      const out = [];
      let splitHoriz;
      if (splitRule === 'shorter') {
        splitHoriz = rect.w >= rect.h ? false : true;
      } else {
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
        if (best && best.sh === sh && best.shortFit <= kerf) break;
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
        elemGroup: p.elemGroup,
        name: p.name,
        lamKey: p.lamKey,
        lamShort: p.lamShort,
        faceMode: p.faceMode,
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

  // Pack ONE homogeneous pool (identical Substrate Thickness AND identical Pasted Laminate Color)
  function packHomogeneousPool(allPieces, config = {}) {
    const kerf = Number(config.kerf ?? 4);
    const trim = Number(config.trim ?? 10);
    const sheetMode = config.sheetMode || 'mixed';
    const w8 = 2440 - trim, h8 = 1220 - trim;
    const w10 = 3050 - trim, h10 = 1220 - trim;

    if (sheetMode === 'jumbo10x4') {
      const pack10 = optimizePacking(allPieces, w10, h10, kerf);
      pack10.sheets.forEach(s => { s.grade = '10x4 ft Jumbo (3050x1220)'; s.sizeFt = '10x4'; });
      return { allSheets: pack10.sheets, sheetCount8: 0, sheetCount10: pack10.sheetCount, oversized: pack10.oversized, totalArea: pack10.totalArea, usedArea: pack10.usedArea };
    }

    if (sheetMode === 'strict8x4') {
      const pack8 = optimizePacking(allPieces, w8, h8, kerf);
      pack8.sheets.forEach(s => { s.grade = '8x4 ft Std (2440x1220)'; s.sizeFt = '8x4'; });
      return { allSheets: pack8.sheets, sheetCount8: pack8.sheetCount, sheetCount10: 0, oversized: pack8.oversized, totalArea: pack8.totalArea, usedArea: pack8.usedArea };
    }

    const tallPieces = allPieces.filter(p => (p.w > w8 || p.h > h8) && !(p.canRotate && p.h <= w8 && p.w <= h8));
    const stdPieces = allPieces.filter(p => !tallPieces.includes(p));

    const pack10 = optimizePacking(tallPieces, w10, h10, kerf);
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
              uid: p.uid, baseLabel: p.baseLabel, room: p.room, roomName: p.roomName, mod: p.mod, elemGroup: p.elemGroup, name: p.name,
              lamKey: p.lamKey, lamShort: p.lamShort, faceMode: p.faceMode,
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
    pack10.sheets.forEach(s => { s.grade = '10x4 ft Jumbo (3050x1220)'; s.sizeFt = '10x4'; });
    pack8.sheets.forEach(s => { s.grade = '8x4 ft Std (2440x1220)'; s.sizeFt = '8x4'; });

    const allSheets = [...pack10.sheets, ...pack8.sheets];
    return {
      allSheets,
      sheetCount8: pack8.sheetCount,
      sheetCount10: pack10.sheetCount,
      oversized: [...(pack10.oversized || []), ...(pack8.oversized || [])],
      totalArea: pack10.totalArea + pack8.totalArea,
      usedArea: pack10.sheets.reduce((a, s) => a + s.usedArea, 0) + pack8.usedArea
    };
  }

  // Laminate-Aware Sheet Packer: NEVER mixes different laminate colors on the same raw full sheet!
  function optimizeSheetsByThickness(catalogItems, thickFilter, config = {}) {
    const scope = config.scope || 'laminate-pooled'; // 'laminate-pooled' | 'pooled' | 'room-laminate' | 'per-room' | 'element-laminate'
    const allPieces = expandPiecesForPacking(catalogItems, thickFilter, config);
    if (!allPieces.length) {
      return { allSheets: [], sheetCount8: 0, sheetCount10: 0, totalSheets: 0, wastePct: 0, oversized: [] };
    }

    // Build deterministic bucket key per Factory Sheet Splitting Mode
    const buckets = new Map();
    for (const p of allPieces) {
      let bKey;
      if (scope === 'element-laminate') {
        bKey = `${p.room}::${p.elemGroup}::${p.lamKey}`;
      } else if (scope === 'room-laminate' || scope === 'per-room') {
        bKey = `${p.room}::${p.lamKey}`;
      } else {
        bKey = `${p.lamKey}`;
      }
      if (!buckets.has(bKey)) buckets.set(bKey, { pieces: [], pieceSample: p });
      buckets.get(bKey).pieces.push(p);
    }

    const combinedSheets = [];
    let c8 = 0, c10 = 0, totalA = 0, usedA = 0;
    const oversized = [];

    for (const [, bucket] of buckets) {
      const p0 = bucket.pieceSample;
      const lamMeta = LAMINATE_META[p0.lamKey] || LAMINATE_META['56156-TD'];
      const subPack = packHomogeneousPool(bucket.pieces, config);
      c8 += subPack.sheetCount8;
      c10 += subPack.sheetCount10;
      totalA += subPack.totalArea;
      usedA += subPack.usedArea;
      oversized.push(...(subPack.oversized || []));

      for (const sh of subPack.allSheets) {
        sh.lamKey = lamMeta.key;
        sh.lamCode = lamMeta.code;
        sh.lamName = lamMeta.name;
        sh.lamShort = lamMeta.short;
        sh.lamHex = lamMeta.hex;
        sh.lamHex2 = lamMeta.hex2 || null;
        sh.lamBorder = lamMeta.border;
        sh.lamTextInk = lamMeta.textInk;
        sh.lamGrain = lamMeta.grain;
        if (scope === 'element-laminate') {
          sh.roomScope = `${ROOM_META[p0.room]?.badge || p0.room} › ${p0.elemGroup}`;
        } else if (scope === 'room-laminate' || scope === 'per-room') {
          sh.roomScope = ROOM_META[p0.room]?.name || p0.room;
        } else {
          sh.roomScope = null;
        }
        sh.globalNo = combinedSheets.length + 1;
        combinedSheets.push(sh);
      }
    }

    return {
      allSheets: combinedSheets,
      sheetCount8: c8,
      sheetCount10: c10,
      totalSheets: c8 + c10,
      wastePct: totalA > 0 ? ((totalA - usedA) / totalA) * 100 : 0,
      oversized
    };
  }

  // Compute physical Merino Laminate sheet order strictly capped at 8ft max (8x4 = 2440x1220 mm)!
  // Tall >8ft (9ft) doors allocate a 400mm Just-Below-Middle Merino Fluted Band so Top + Bottom plain Merino stays <= 2420mm!
  function computeLaminateOrder(packs) {
    const order = new Map();
    function addLam8(key, code, name, eb, hex, hex2, sheetsDelta) {
      if (!order.has(key)) {
        order.set(key, { key, code, name, eb: eb || '', hex, hex2: hex2 || null, count8: 0, count10: 0, total: 0 });
      }
      const entry = order.get(key);
      entry.count8 += sheetsDelta;
      entry.total += sheetsDelta;
    }

    for (const pack of Object.values(packs)) {
      for (const sh of pack.allSheets) {
        if (sh.lamKey === 'CNC-PAINT') continue; // Painted / PU / Stucco finish
        const sf = sh.sizeFt || (sh.width > 2500 ? '10x4' : '8x4');
        const eq8x4 = sf === '10x4' ? (3050 / 2440) : 1; // 1.25x standard 8x4 laminate area if >8ft carcass spliced behind shelves
        const lamMeta = LAMINATE_META[sh.lamKey] || LAMINATE_META['56156-TD'];

        if (sh.lamKey === '56156-TD') {
          let bothArea = 0, singleArea = 0;
          for (const pl of sh.placements) {
            const area = pl.w * pl.h;
            if (pl.faceMode === 'both-56156') bothArea += area;
            else singleArea += area;
          }
          const tot = bothArea + singleArea || 1;
          const bothFrac = bothArea / tot;
          addLam8('56156-TD', '56156 TD', 'Merino 56156 TD Carnaby Wood (All Interiors)', '56156TD', '#8e6548', null, eq8x4 * (1 + bothFrac));
          if (singleArea > 0) {
            addLam8('LINER-08', '0.8mm LINER', '0.8mm White Balancer Liner (Wall / Concealed Sides)', 'N/A', '#f7f8f6', null, eq8x4 * (singleArea / tot));
          }
        } else if (sh.lamKey === 'BR1-DUAL') {
          addLam8('21082-BLUE', '21082', 'Merino 21082 Celestial Blue (Pg 73)', '21082', '#6e93b3', null, 0.5 * eq8x4);
          addLam8('22134-PINK', '22134', 'Merino 22134 Flamingo Pink (Pg 73)', '22134', '#dfa1ab', null, 0.5 * eq8x4);
          addLam8('56156-TD', '56156 TD', 'Merino 56156 TD Carnaby Wood (All Interiors)', '56156TD', '#8e6548', null, eq8x4);
        } else if (sf === '10x4' && (sh.lamKey === 'BR2-BEIGE' || sh.lamKey === '22261-ECRU')) {
          // BR2 & Living DB 9ft doors use Fluted Waist Band so ALL laminates fit standard 8x4 (<=2440mm) sheets
          const fMeta = LAMINATE_META['22107-VL'];
          addLam8(lamMeta.key, lamMeta.code.split(' + ')[0], lamMeta.name.split(' + ')[0] + ' (Top+Bot <=8ft)', lamMeta.eb, lamMeta.hex, null, 0.88);
          addLam8(fMeta.key, fMeta.code, fMeta.name, fMeta.eb, fMeta.hex, null, 0.37);
          addLam8('56156-TD', '56156 TD', 'Merino 56156 TD Carnaby Wood (All Interiors)', '56156TD', '#8e6548', null, eq8x4);
        } else if (sf === '10x4' && sh.lamKey === '27164-BALLET') {
          // Master 9ft doors split @ Y=820 via 12mm Rose Gold T-Inlay Strip -> full 8x4 27164 LV Ballet coverage
          addLam8(lamMeta.key, '27164 LV', 'Merino 27164 LV Ballet (<=8ft @ Rose Gold Strip)', lamMeta.eb, lamMeta.hex, null, eq8x4);
          addLam8('56156-TD', '56156 TD', 'Merino 56156 TD Carnaby Wood (All Interiors)', '56156TD', '#8e6548', null, eq8x4);
        } else {
          addLam8(lamMeta.key, lamMeta.code.split(' + ')[0], lamMeta.name.split(' + ')[0], lamMeta.eb, lamMeta.hex, null, eq8x4);
          addLam8('56156-TD', '56156 TD', 'Merino 56156 TD Carnaby Wood (All Interiors)', '56156TD', '#8e6548', null, eq8x4);
        }
      }
    }

    return [...order.values()].map(e => ({
      ...e,
      buy8: Math.ceil(e.count8),
      buy10: 0,
      buyTotal: Math.ceil(e.count8)
    })).sort((a, b) => b.buyTotal - a.buyTotal);
  }

  function computeProjectCutPlan(options = {}) {
    const T = Number(options.boardThick ?? 19);
    const BACK_T = Number(options.backThick ?? 8);
    const DRW_BTM_T = Number(options.drwBtmThick ?? 12);
    const roomFilter = options.room || 'all';
    const scope = options.scope || 'laminate-pooled'; // 'laminate-pooled' | 'room-laminate' | 'element-laminate' (also accepts legacy 'pooled'/'per-room')
    const catalogAll = buildRawCatalog(options);
    const catalog = roomFilter === 'all' ? catalogAll : catalogAll.filter(c => c.room === roomFilter);

    const packs = {};
    for (const th of [`${T}mm`, `${T}mm BB`, 'HDHMR', `${DRW_BTM_T}mm`, `${BACK_T}mm`]) {
      packs[th] = optimizeSheetsByThickness(catalog, th, { ...options, scope });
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

    const totalEbMm = catalog.reduce((sum, i) => sum + i.ebLenTotalMm, 0);
    const totalPieces = catalog.reduce((sum, i) => sum + i.qty, 0);
    const laminateOrder = computeLaminateOrder(packs);

    const byRoom = {};
    for (const rk of Object.keys(ROOM_META)) {
      const rItems = catalogAll.filter(i => i.room === rk);
      const rEbMm = rItems.reduce((s, i) => s + i.ebLenTotalMm, 0);
      const rScope = { ...options, scope: 'laminate-pooled' };
      const rPack19 = optimizeSheetsByThickness(rItems, `${T}mm`, rScope);
      const rPackBB = optimizeSheetsByThickness(rItems, `${T}mm BB`, rScope);
      const rPackHdmr = optimizeSheetsByThickness(rItems, 'HDHMR', rScope);
      const rPack12 = optimizeSheetsByThickness(rItems, `${DRW_BTM_T}mm`, rScope);
      const rPack8 = optimizeSheetsByThickness(rItems, `${BACK_T}mm`, rScope);
      byRoom[rk] = {
        meta: ROOM_META[rk],
        items: rItems,
        piecesCount: rItems.reduce((s, i) => s + i.qty, 0),
        ebMetres: r1(rEbMm / 1000),
        sheets19: rPack19.totalSheets,
        sheets19_8: rPack19.sheetCount8,
        sheets19_10: rPack19.sheetCount10,
        waste19Pct: r1(rPack19.wastePct),
        sheetsBB: rPackBB.totalSheets,
        sheetsHdmr: rPackHdmr.totalSheets,
        sheets12: rPack12.totalSheets,
        sheets8: rPack8.totalSheets
      };
    }

    return {
      ROOM_META,
      LAMINATE_META,
      options: { T, BACK_T, DRW_BTM_T, ebThick: Number(options.ebThick ?? 1), kerf: Number(options.kerf ?? 4), trim: Number(options.trim ?? 10) },
      catalog,
      packs,
      laminateOrder,
      byRoom,
      totalPieces,
      totalEbMetres: r1(totalEbMm / 1000)
    };
  }

  root.CutoutEngine = {
    ROOM_META,
    LAMINATE_META,
    buildRawCatalog,
    optimizePacking,
    optimizeSheetsByThickness,
    computeProjectCutPlan
  };
})(typeof window !== 'undefined' ? window : globalThis);
