# Sarang House Design &bull; 3BHK Interactive 3D Coordination Portal

Interactive 3D WebGL digital twin, architectural coordination model, and millwork register for the **Sarang House Design 3BHK flat**. Built with [Three.js](https://threejs.org/) using verified dimensions from `floor plan measurement.pdf`.

🌐 **Live Website (GitHub Pages):**  
**[https://arjunsedani.github.io/saranghousedesign/](https://arjunsedani.github.io/saranghousedesign/)**

---

## 🏛️ Interactive 3D Rooms Directory

| Room / Model | Direct URL | Dimensions (CAD) | Key Features |
|---|---|---|---|
| **All Rooms Portal** | [`index.html`](index.html) | Whole 3BHK | Central hub with specs schedule & room cards |
| **Room Workshop** | [room-planner.html](room-planner.html) | Editable millimetre geometry | Draw rooms and walls, place doors/windows, resize modules, edit cabinet internals, review fit and save projects |
| **Living & Dining Hall** | [`living-dining.html`](living-dining.html) | 8,975 x 3,300 x 2,790 mm | 3,920 mm TV wall (620 DB + 600 Glass at 2,560 H + 2,700 Wave/4x600+300 R190), 590x2,120 Mandir, 10 ft sofa-bed, quartz dining |
| **Parallel Kitchen** | [`kitchen-design.html`](kitchen-design.html) | 2,630 x 3,500 x 2,790 mm | 900 H counter (120+740+40), 780 O1/A1 tower, 750/575 banks, 1,775 wet run, 2,140..2,780 lofts (200 end margins) |
| **Master Bedroom** | [`master-bedroom.html`](master-bedroom.html) | 4,150 x 4,350 x 2,770 mm | 2,850x570 wardrobe (7 full doors, no loft), 120 dummy ceiling (2,650 soffit), 6x6.6 ft cot, 900 W dresser (600 knee) |
| **Bedroom 1 (Kids)** | [`bedroom-1.html`](bedroom-1.html) | 3,630 x 3,560 x 2,810 mm | 2,380 west run (880 ward + 1,500 Murphy, 6 lofts) + 3,550 east wall (875 mirror + 1,800 seat 910 sill + 875 study) |
| **Bedroom 2 (Guest)** | [`bedroom-2.html`](bedroom-2.html) | 3,300 x 3,560 x 2,810 mm | 2,300 wardrobe (2,220 3-bay + 80 scribe) under 120 dummy ceiling (2,690 soffit), used-clothes pocket, storage bed |
| **Source CAD Review** | [`source-review.html`](source-review.html) | In-browser PDF | Vector PDF inspection tool with text extraction and zoom |

---

## Shared Navigation and Responsive Controls

Every page has the same **Pages** menu, with direct **Planner** and **Catalog** links. The original room models retain their independent geometry and saved edits. The common interface lives in [studio-ui.js](studio-ui.js) and [studio-ui.css](studio-ui.css); no build step is required. Current Chrome, Edge, Firefox or Safari with the native Popover API is required.

- **Layout planner:** Project contains layout selection, active room and Save/Open; Build contains room/wall/opening tools; Furniture contains the catalog and advanced plywood builders; Inspect contains sizes, positions, finishes, mechanisms and room height; View & light contains camera, transform, display and lighting controls; Review contains fit warnings and model checks. Undo/Redo and Plan/3D remain above the drawing.
- **Detailed room and full-house studies:** View contains camera presets and walkthrough/export actions; Room contains the original mechanism toggles, schedules and checks; Inspect & edit contains part search, dimensions and expandable transform/plywood controls. Room creation and parametric room resizing belong to the separate layout planner, not the reference-study models.
- **Catalog:** Browse items selects an item; the edit form stays on the page; Preview holds the drawing and expandable JSON record; Catalog files holds import/export and validation. JSON downloads are project/catalog data, not HTML or JavaScript source.
- Narrow screens use bottom sheets with touch-sized controls. Escape or the close button dismisses a sheet; clicking outside also dismisses it. Pages includes **Phone preview**, which opens the current page in a 390 px iframe for checking responsive layouts. It is a live page: edits still use normal browser storage. **Check interface** checks navigation targets, retained controls and horizontal overflow at the current width.

### Source-Code Privacy

An iframe, disabling right-click, blocking keyboard shortcuts, or minifying/obfuscating files cannot prevent users from inspecting or downloading HTML, JavaScript, 3D assets or JSON delivered to their browser. This application does not claim that protection or block browser accessibility/debugging controls. The phone-preview iframe is only a responsive layout preview.

For confidential implementation, keep the repository private and move proprietary calculations, validation and data-access logic to an authenticated server API. Serve only the frontend and model data necessary for authorized use; those client-delivered assets remain inspectable. Access control limits who can use the application, not whether an authorized user can copy downloaded code. Pure static/GitHub Pages hosting cannot keep client-side source secret. A server-backed deployment needs a separate backend, authentication and hosting decision; it has not been added here.

## Room Workshop / Editable Module Planner

Open [room-planner.html](room-planner.html). Keep [room-planner.js](room-planner.js), [room-planner.css](room-planner.css), [catalog.html](catalog.html) and the `assets/catalog` directory together. No build or installation is required; internet access loads Three.js and Lucide. For first use through `file://`, initialize the catalog as described below. The detailed room studies also have their own actual-geometry editor, described below.

### Door, Wardrobe and Tandem Builders

- **Build > Door:** choose a wall, width, height, offset, hinge edge and swing direction before choosing **Create door**, or click a wall in plan to place it at that point. Hinge left/start and right/end are relative to the wall's start-to-end direction, not the current camera. Swing direction chooses the side of that wall. The opening angle and **Open / Close** controls operate the placed door. Windows use the same wall/size/offset workflow without hinge controls.
- **Build > Wardrobe:** start with 6 ft (1828.8 mm, three compartments) or 8 ft (2438.4 mm, four compartments), or enter custom dimensions under **Size, position & rotation**. Select a compartment and set its drawer/shelf counts and hanging rail. Drag Drawer, Shelf or Hanger onto a compartment, or select the compartment and tap the fitting button. Drag a divider, use its left/right arrow keys (5 mm; Shift for 25 mm), or enter a clear compartment width. Adjacent widths balance without changing overall width; partitions, shutters and fittings follow those widths. Counts and available height are validated before creation.
- **Build > Tandem bank:** choose a common overall width (450, 600, 750, 900, 1000 or 1200 mm), one to three columns and two or three tandems independently per column. The 600 mm low-unit and 900 mm standard presets are finished countertop elevations above the floor, including a configurable 12-60 mm top (20 mm default) and 100 mm plinth. Presets reset the base elevation to zero. Custom size/elevation remains editable. Tandem fronts divide the available cavity equally with modeled gaps; the generated bank has a countertop and no extra full-height shutters.
- **Create** builds the full cabinet and individual internal parts. **Open / Close** operates the cabinet shutters and drawers; individual drawers retain extension controls. **Apply cabinet design** rebuilds contents after compartment or construction-size changes and requests confirmation before replacing manual internal edits. Copy, undo/redo, project Save/Open and saved library modules preserve compartment settings and generated parts. Ordinary non-builder cabinets retain their existing manual-edit workflow.

These are planning templates, not manufacturer hardware schedules. Wardrobe drawers default to 180 mm high; hanging compartments reserve at least 900 mm of vertical space. Tandem heights are calculated to fill the cavity, not selected from a hardware brand's approved sizes. Verify rail length, drawer load rating, hinges, countertop support, site clearances and all fabrication dimensions before manufacture. Existing room-study HTML models are not changed by these builders.

### Shared Furniture Catalog

[Catalog Manager](catalog.html) is the onboarding and configuration page. All 40 former built-in module definitions, including plywood presets, now live in [assets/catalog/catalog.json](assets/catalog/catalog.json), alongside two ready-made tandem combinations. The planner no longer contains a `const catalog = [...]` table and does not load furniture data from the room-study HTML files.

The shared asset folder contains the JSON definitions, [catalog validation and storage](assets/catalog/catalog.js), [procedural furniture geometry](assets/catalog/geometry.js), and the manager's JavaScript and CSS. The `kind` field selects a supported procedural geometry recipe; adding a new item or drawer combination requires no JavaScript changes. Entirely new geometry kinds still require a renderer implementation. Detailed legacy room studies remain independent reference models, not catalog sources or automatically synchronized catalog consumers. Three.js and Lucide still load from their CDNs; this is not an offline vendor bundle.

1. Open **Catalog Manager**. For direct local-file use, choose **Import JSON** and select the bundled `assets/catalog/catalog.json`. Browsers restrict automatic local JSON reads, so this is a one-time setup per browser/storage location. HTTP hosting loads the bundled JSON automatically when no working catalog has been saved.
2. Select an item to edit, choose **Duplicate** to make a variant, or **New item** to onboard a module. Set a unique key, name, category, dimensions, finish and construction parameters. Built-in keys remain stable because room presets refer to them. New categories appear in the planner automatically.
3. For a cabinet, enable **Custom drawer combination**. Rows run **bottom to top**, and the same stack repeats in each bay. Choose wooden drawers or metal tandems independently per row. Small, Medium and Large initially set 120, 200 and 300 mm heights; every height is editable. Add/remove/reorder rows as needed. For two medium tandems, use two `tandem` rows at 200 mm. For a mixed stack, use Large 300, Medium 200 and Small 120 from bottom to top. These labels are planning sizes, not manufacturer hardware specifications.
4. **Save item** validates the recipe and stores it in the shared working catalog. Invalid heights, duplicate keys and stacks exceeding the cavity are rejected. The preview shows the front envelope and exact row heights. **Archive** hides a catalog item without deleting any previously placed furniture; enable **Include archived** to restore it.
5. In Room Workshop, choose **Reload catalog** to see saved items without changing your layout, then place the new module. Placed furniture keeps its own dimensions and contents, so editing the catalog never silently alters an existing project. Project Save/Open also retains custom drawer recipes. Changing a placed cabinet's drawer-count field switches it back to count-based drawers when internals are regenerated.
6. **Export JSON** downloads the full current catalog. Browser-local saves do **not** overwrite the repository JSON file. Use the exported catalog for backup, transfer, or deployment as the bundled JSON; importing it explicitly replaces the working catalog. Room project JSON and catalog JSON are different formats. A revision check prevents another open manager page from silently overwriting newer catalog edits.

Catalog Manager and Room Workshop use a shared storage frame at the same path, including in file mode; storage must be enabled. **Check catalog** validates the catalog and drawer recipes. Room Workshop's **Check model** additionally checks generated drawer types/heights/spacing, saved-project round trips and rendered geometry. No catalog workflow reads or extracts assets from the existing bedroom, kitchen or living-room HTML pages.

### Shutters, Finishes and Lighting

**Panorama** opens a full-screen, eye-level look around the current room. Drag or swipe, use the arrow keys, or tap the turn buttons. Close it to return to editing. In the planner choose the active room first; the panorama temporarily shows full walls and finished fronts without drafting overlays. Each room study, the full-house model and new planner projects use a neutral tone mapper with modest saturation and contrast, directional shadows and balanced reflections. This changes the rendering, not stored finish colors or dimensions; actual finishes still depend on the light and display.

Catalog cabinets now include hinged shutter pairs per bay by default. Tandem banks and low drawer cabinets use drawer fronts without extra full-height shutters. Open-front carcasses stay open. In Catalog Manager or the planner, set **Shutters** to Automatic, Hinged, Glass or No shutters; clear **Open-front carcass** to enable shutters on a custom carcass. **Cabinet interiors** hides shutters for inspection and is off by default.

Select a cabinet and use **Open / Close** to operate its shutters and all nested drawers. The angle slider moves shutters from 0 to 120 degrees without moving the cabinet. Select an individual drawer for a continuous extension slider, from closed to 90% of its depth; opening it also opens its parent shutters. Architectural doors have an angle control too. These are adjustable planning mechanisms, not manufacturer-specific hinge/runner simulations. Fit Review checks open shutter panels against wall solids and other furniture, and flags extended drawers behind closed shutters. It does not verify the entire shutter sweep, handle collisions, or hinge hardware.

Independent **Carcass / plywood**, **Shutters**, **Drawer fronts** and **Drawer box / sides** colors are available in the planner and catalog. Generated drawers inherit cabinet drawer colors; explicitly recolored children retain their overrides. Moving an inherited part does not freeze its finish. Select a room to change its wall finish, or a wall for an individual override. Finishes and open positions persist in project JSON, local drafts and undo/redo. Reusable library modules start closed.

In **3D**, use **Day** or **Night** beneath the drawing. Day uses shadowed sunlight; Night enables warm room lights. Adjust sun direction/elevation, room-light brightness and exposure independently. **Hide grid / labels** removes drawing overlays; **All** frames the full layout. Environment reflections, physical materials and soft shadows apply throughout the planner. Lighting settings are saved with the project. The first six rooms cast artificial-light shadows to limit GPU load; all rooms receive a light.

Lighting is an approximate visual preview, not a photometric or site-specific solar analysis. Rooms have no simulated ceiling enclosure, cutaway walls alter the shadows, and glazing/indirect light are simplified. Disable **Cutaway walls** to inspect full-height wall shadows. Detailed standalone room studies and the original full-house page remain independent; these controls apply to the shared-catalog Room Workshop layout.

### Planner Workflow

1. Choose a room preset or start an empty layout. The initial project contains three bedrooms, kitchen and living/dining with reference room dimensions. Their arrangement is a layout study, not the verified site floor plan.
2. Select **Room** or **Wall**. Draw using two points in plan, or enter exact dimensions/endpoints in the properties form and choose **Create**. Drawing uses the height entered in the form and returns to Select after creation; Escape cancels an unfinished drawing. Walls are measured on their centreline; generated rectangular room dimensions are clear internal sizes.
3. Select **Door** or **Window** in Build and configure it before creation, or click a wall in plan to place it. Openings remove actual wall segments. Edit width, height, wall offset and sill; doors also have swing direction, hinge edge and exterior-door designation. Swing sides are relative to the wall's start-to-end direction.
4. Add a library module to the active room. Select it in the drawing, object list or selection dropdown. Edit width, height, depth, X/Z position, base elevation and rotation; choose **Apply dimensions**. Drag in plan or choose **XYZ** in 3D for all movement handles. **X** moves left/right, **Y** up/down and **Z** front/back along world axes. **Rotate Y** turns horizontally; **Rotate X** and **Rotate Z** tilt vertically; **Rotate XYZ** exposes all rotation rings. Every axis supports full 360-degree rotation, including plywood, walls and nested drawers. Choose **Angle snap: Free** for unrestricted angles, or 1, 5, 15 or 45 degree increments. Numeric angles are parent-local Euler angles in Y-X-Z order; equivalent angles may change after crossing 90 or 180 degrees without changing the orientation. Moves and rotations support undo/redo and project saving. **Floor** places the lowest rotated corner on the floor. **Align to wall** provides a horizontal alignment and 10 mm rear gap.
5. To build a wardrobe, select a cabinet, choose **Inside selected cabinet**, select its bay number, then add a drawer, tandem drawer, shelf, partition or rail. Width is based on the clear bay and the proposed side allowance. Existing loose parts can be assigned through **Container** without silently resizing them. Their positions are relative to the parent cabinet base, not the room floor.
6. Changing an ordinary cabinet's size preserves manually edited contents so mismatches remain visible. Set bay/drawer/shelf/loft parameters and use **Regenerate shelves + drawers** to deliberately replace the internals. Wardrobe/tandem builders instead offer **Apply cabinet design**, with confirmation before rebuilding changed contents. **Save as library module** preserves edited dimensions and nested parts as a reusable project template. **Duplicate** copies an assembly and its contents.
7. **Run Capacity** reports width-only packing and can place a row of wardrobe bays along the active room's north side. Fit Review then checks room/height limits, walls, furniture envelopes, cabinet cavities, bay partitions, sibling parts, front access and conservative door-swing envelopes. Extended drawers are checked in their moved position.
8. **Save/Open** downloads/imports editable JSON, including saved modules. Local drafts are autosaved when browser storage is available. **Schedule** exports module dimensions and parent IDs as CSV; the camera button exports PNG. Undo/redo is session-local. **Check model** runs geometry, openings, nested-placement, project-round-trip and nonblank-render checks.

**Carcass**, **Drawer box** and **Tandem box** create custom-sized modules directly from the drawing toolbar. Enter width/height/depth and choose Create, or click two opposite footprint corners; the drawn width/depth replace the form dimensions while its height and construction settings are retained. A carcass is open-front with sides, top, bottom and back; its roof remains visible in Cabinet interiors mode. A drawer box is an open-top five-panel box with editable side and bottom thickness. Tandems retain the planning metal-side construction. New modules are editable, duplicable and reusable in the library. Drawn modules start unattached at floor level; use Container afterward to place a drawer inside a cabinet.

**Room Height / Apply wall height** updates the active room and all its linked walls. Individual walls also have an editable Height field. Height edits disable Cutaway walls so the increase is visible; cutaway normally displays only the first 500 mm. Height-only room edits retain wall positions and rotations. Changing the room footprint still regenerates its perimeter, so set the room footprint before customizing perimeter walls.

Fit Review checks the world-space rotated bounds of every furniture item, including nested parts and extended drawers, against the lower of the room height and the tops of its linked walls. Below-floor corners are flagged too. For tilted walls, the wall top is the highest transformed corner; this is a conservative common height limit, not a sloped-ceiling simulation. Assign a custom wall through **Room height boundary** to include it; leave interior partitions unassigned. Unassigned furniture is matched by its base position to a room, or flagged when no room can be found. These are planning envelope checks, not a structural or fabrication approval.

Walls support XYZ translation and full three-axis rotation. Attached doors/windows follow the complete wall transform, and wall length remains constant during tilting. Wall End X/Z fields describe the untilted reference centreline, not the projected endpoint of a tilted wall. Door/window offset and sill remain wall-local dimensions. Saved projects and module schedules retain X/Z tilt as well as Y rotation; older yaw-only projects load with zero tilt.

Use **Copy/Paste** (Ctrl+C / Ctrl+V) or **Duplicate** (Ctrl+D) for any placed module or cabinet content. Cabinet copies include independent drawers and shelves. Change **Name** and apply to rename a module or part, then save it as a new library module when needed. Clipboard shortcuts do not intercept typing in fields. The clipboard is local to the current page; saved projects retain pasted modules.

## Edit the Detailed Room Models

[master-bedroom.html](master-bedroom.html), [bedroom-1.html](bedroom-1.html), [bedroom-2.html](bedroom-2.html), [kitchen-design.html](kitchen-design.html), [living-dining.html](living-dining.html) and [fullhouse3d.html](fullhouse3d.html) share [model-editor.js](model-editor.js) and [model-editor.css](model-editor.css). Keep these files together. No installation or server is required.

1. Open **Model Editor** and enable **Edit model**. Select a module/part from the dropdown, or search and press Enter to select the first match. Clicking the model selects a visible mesh; **Parent assembly** selects its containing assembly. **Focus selection** frames it. Hidden manufacturing proxies and annotation sprites are not editable geometry.
2. Use **Move** or **Rotate**, with **XYZ**, **X**, **Y** or **Z** axes and independent movement/angle snapping. Move handles operate in world axes; numeric centre positions are world coordinates. Numeric angles are parent-local Euler angles. Edit **Width/Height/Depth**, **Name** and position/angles, then **Apply**. Dimensions are measured in the part's local axes, with the original component's width-axis convention where available.
3. Use **Copy**, **Paste**, **Duplicate**, **Delete**, **Undo** and **Redo**, or their keyboard shortcuts. A copied assembly carries its actual geometry and child parts. Copies are independent; changing a drawer does not change its source.
4. On the master-bedroom page, select the **Headboard** assembly to change **Corner radius** (60-1000 mm; original 520). The walnut frame, cushion, LED halo and adjacent spandrels rebuild together. The same control is retained when copying that assembly. This is a profile-radius edit, not a freeform surface modeller.
5. Edits autosave per HTML page when local storage is available. **Save edits/Open edits** transfers a JSON edit file for that same page/revision. **Original** restores original geometry and supports Undo. **Edited CSV** exports current individual geometry dimensions; the original CSV is disabled while edits are present. Assemblies and children must not be added together as material quantities.
6. **Check edits** exercises resizing, nested world movement, centre-preserving rotation, independent copies, JSON geometry round trips, real-part restoration and nonblank rendering. These tests are editor checks, not a new collision, hardware or fabrication approval.

Mechanism animations pause while editing or while modified geometry remains, so opening/closing animations cannot overwrite your positions. Width/height/depth edits scale the selected actual geometry, including its panel thicknesses and hardware when selecting an entire assembly; they do not automatically redesign joints, runners, shelves or cut lists. Resize individual parts for targeted changes. Original dimension annotations, room schedules and reference inspectors are baseline-study information, not regenerated shop drawings. Review clearances and construction after every redesign. The planner, individual room pages and full-house page save independently; changes do not synchronize across them or rewrite the HTML source.

The library contains parametric planning versions of the existing wardrobes, tandem banks, mandir, display cabinets, beds, curved sofa, tables, shelves and drawer boxes. It is not a copy of every decorative/manufacturing part from the detailed studies. Cabinet fronts and hardware are simplified; the Murphy module is a folded envelope. Module schedules include both assemblies and children, which must not be added together as quantities of material.

### Build with Plywood

The **Plywood / Custom Modules** builder offers 12, 16 and 18 mm plywood. Choose **Upright side / partition**, **Horizontal shelf / top**, or **Back / front panel**, enter your other two dimensions, name the part and choose **Add plywood**. The thickness axis is locked while creating the panel; all dimensions remain editable after placement. The Plywood library also includes all nine thickness/orientation presets.

Choose **In active room** to place a loose board anywhere. Use the existing XYZ handles, rotation, position inputs, duplicate and rename controls to arrange it. For a reusable design, choose **New custom module**, set its overall envelope dimensions, and add panels, shelves, drawers, tandems and rails with **Inside selected module**. The new module starts empty; unlike the cabinet template, it does not generate extra sides or fronts. Parts retain your exact dimensions and positions. Select the parent module to move/rotate/copy everything together, then use **Save as library module** to reuse the complete design. You can also assign loose parts through **Container**; their room position is preserved, except elevation below the container base is clamped to zero.

For example, a 900 W x 2400 H x 600 D carcass with 18 mm panels can use two sides (18 x 2400 x 600) at local X -441 and +441; top/bottom (864 x 18 x 582) at local Y 2382 and 0, Z 9; and a back (864 x 2400 x 18) at local Z -291. The sides, back and horizontal panels meet without overlapping. Add drawers or shelves inside and set their exact clearances manually. The same method supports table tops/legs, lofts and kitchen cabinets. Custom modules currently contain loose parts directly, not nested cabinet assemblies. Their envelope is user-defined and does not automatically grow or resize child panels.

The original room pages also have **New plywood** in Model Editor, including a **Five-panel carcass** option. It creates independently editable sides, top, bottom and back, placed at the current view target on the floor. These new parts support the same move, rotate, resize, copy, rename, undo and saved-edit controls. No board layout establishes joinery, fixing strength, grain direction or a cutting release.

All sizes are millimetres. A renderer pixel is not a fixed physical scale: zoom changes the view, never the model dimensions. Collision checks use oriented envelopes and can flag intentional nesting such as chairs under tables. Door checks conservatively reserve the full swing square. Drawer side allowances are editable proposals, not a selected runner manufacturer's drilling chart. Raised modules require independently verified supports/anchors. No automated check establishes load capacity, building-code compliance, service clearance, usability or cutting approval.

## 🚀 GitHub Pages & GitHub Actions Setup

This repository is configured for automated continuous deployment to **GitHub Pages** using GitHub Actions (`.github/workflows/deploy.yml`).

### How to Enable GitHub Pages (One-Time Setup in GitHub):
1. Go to your repository on GitHub: `https://github.com/arjunsedani/saranghousedesign`
2. Click on **Settings** (top tabs).
3. In the left sidebar, click **Pages** (under "Code and automation").
4. Under **Build and deployment** > **Source**, select **GitHub Actions**.
5. Once selected, pushing any commit to the `main` branch will automatically trigger `.github/workflows/deploy.yml` and publish your website live to:
   **`https://arjunsedani.github.io/saranghousedesign/`**

You can also trigger a manual deployment anytime from GitHub under **Actions** > **Deploy to GitHub Pages** > **Run workflow**.

---

## 📐 Verified Architectural Dimensions

All room geometry is mapped strictly to the structural and clearance constraints in `floor plan measurement.pdf`:

- **Combined Living & Dining Span:** 8,975 mm (Living: 4,440 mm, Dining: 4,535 mm, Width: 3,300 mm)
- **Floor-to-Slab Height:** 2,794 mm (9 ft 2 in)
- **Peripheral False Ceiling Drop:** 101.6 mm (4 in) &rarr; 2,692.4 mm finished ceiling level
- **Master Bedroom Usable East Wall:** 3,400 mm after 950 mm entrance door swing
- **Sitout Balcony:** 1,525 x 3,300 mm with SLD1 2,400 x 2,100 mm sliding glass doors

---

## 🛠️ Local Development & Viewing

All HTML files are self-contained and run directly in modern web browsers:
1. Double-click or open `index.html` in Chrome, Edge, Safari, or Firefox.
2. WebGL 2.0 with hardware acceleration is recommended for optimal rendering.
3. Use the navigation links at the top of every room to move between spaces seamlessly.

