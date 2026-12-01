# Project: Cabled In

## Overview
**Cabled In** is a 2D top-down simulation/action game built with HTML5 Canvas and JavaScript, packaged for desktop via Electron/Tauri.

### Core Premise & Theme
- **Setting**: An enormous high-density server warehouse / data center with decaying rack uptime, overheating units, disconnected links, and cascade failures.
- **Player Mechanics**:
  - Momentum-based physics: Low-friction, slippery raised data-center floors allowing drift and inertia.
  - Patch Cable Management: Dragging patch cables between racks, managing cable slack/tension, connecting switch/server ports to restore uptime before thermal throttles or critical failures occur.

### Current Architectural Focus & Milestone
1. **Virtual Tracking Camera**:
   - Smooth target tracking (lerp / dampening) following the sliding player.
   - World-to-screen and screen-to-world coordinate transformations.
   - Screen boundaries, lookahead based on player velocity, and zoom/shake capabilities.
2. **Viewport Culling**:
   - Spatial partitioning (uniform grid or bounding-box queries) for massive warehouse maps.
   - Strict frustum/viewport culling with safety margins to ensure only visible racks, cables, tiles, and particles draw per frame.
3. **Off-Screen Directional Alerts**:
   - Clamped edge-of-screen radar/indicators pointing to out-of-viewport racks undergoing uptime decay or active alarms.
   - Dynamic distance readouts, color-coded urgency (warning vs. critical failure), and rotation pointing directly along the off-screen vector.
   - **Destroyed Server Arrow Suppression**: Destroyed/exploded server racks (`isDestroyed: true`) are omitted from off-screen radar indicators to keep the HUD clean and prevent visual clutter when multiple servers are dead.
   - Objective Target Beacon: When dragging a patch cable, an emerald beacon points directly to the destination server rack across the warehouse.

4. **Incident & Patch Cable Mechanics**:
   - Random Chance Errors: Racks trigger randomized faults (e.g. `CABLE_DISCONNECT`) linking to another target rack across the warehouse.
   - Proximity Interaction: `[E]` grabs the patch cable from the failing rack.
   - Floor Physics Dragging: Cable trails smoothly behind sliding cart across data center aisles.
   - Target Port Snapping: Walking up to destination rack and pressing `[E]` plugs the cable in, restores uptime, spawns data sparks, and runs active data packet animations along the cable.
   - Cancel / Drop: `[Q]` drops the active cable.

5. **NOC Master Console & Auth Lockout Minigame**:
   - Random Chance Error `AUTH_LOCKOUT`: Racks trigger an authorization lockout with a randomized 4-digit PIN.
   - Master Station Desk: Positioned at the bottom (South) of the warehouse with multiple terminal displays and its own solid hitbox (`x: Center - 120`, `y: 3030`), flanked with generous 300px drift channels by the Facility Supplies Closet (`x: Center - 600`) to the west and IT Supply Depot (`x: Center + 420`) to the east.
   - On-Foot PIN Retrieval: The player must physically slide to the failing rack and press `[E]` to read and copy the 4-digit PIN into their HUD clipboard buffer before they can solve it.
   - Terminal Minigame: Walking up to the South NOC Desk and pressing `[E]` opens the interactive cyber override terminal with keypad (supporting mouse clicks and physical keyboard input `0-9`, `Backspace`, `Enter`, `Escape`).
   - Live Emergency Countdowns in Keypad: Overheat timers across the warehouse—including the target node's 30s critical countdown—continue ticking live while inside the keypad modal, featuring a real-time countdown readout and depleting danger bar to maintain high-stakes tension.
   - Entering the correct PIN restores the rack's uptime and clears the alarm.

6. **Hitbox Obstacle Slalom & Cushioned Perimeter Wall Bouncing**:
   - Server racks have solid AABB hitboxes with elastic bounce and momentum deflection (`restitution: 0.45`).
   - World Perimeter Walls feature energetic cushioned boundary reflections (`WALL_RESTITUTION: 0.60`, jumps to `0.92` during Cannon puck launches) with authentic impact sparks, acoustic collision feedback, and Slalom Precision Springs rebound compatibility.
   - Racks are spaced with open gaps (player diameter is 32px), creating a fast, chaotic slalom drift experience.
   - Cross-Aisle Corridors: Clear transit breaks across the warehouse.
   - Scenario 1 (Beginner Deployment) features a dedicated 640px+ South Operations Concourse, giving massive clearance between the bottom server row and the NOC Terminal, Supplies Closet, and IT Shop Kiosk.

7. **Configurable Movement Parameters (`CONFIG`)**:
   - `CONFIG.SPEED`: Maximum top velocity (e.g. 650).
   - `CONFIG.FRICTION`: Surface slipperiness (updated to `0.982` for fast, extended inertia drift).
   - `CONFIG.ACCELERATION`: Propulsion responsiveness (e.g. 1150).
   - `CONFIG.BRAKE_FRICTION`: Spacebar anchor strength (e.g. 0.88).

8. **Universal Server Codes**:
   - ALL server racks across the warehouse have persistent 4-digit diagnostic PINs.
   - Sliding up to ANY rack and pressing `[E]` reads and logs its PIN into the HUD clipboard buffer.

9. **IT Supply Depot & Powerup Economy**:
   - Data Credits (`⚡`): Earned by restoring cable links (+60⚡), authenticating PIN overrides (+75⚡), and high uptime dividends (+10⚡).
   - Supply Kiosk: Physical station positioned at the South wall (`x: Center + 420`, `y: 3030`) with solid hitboxes, or toggled on-demand via `[K]` key.
   - Powerup Catalog:
     - **High-Voltage Energy Drink** (Base: 150⚡, +50⚡ per purchase): Permanently boosts player maximum speed limit by +35 px/s per drink (with responsive acceleration scaling).
     - **Neodymium Floor Magnet** (Base: 150⚡, +50⚡ per purchase): Permanently increases ground friction and floor traction (reduces slip factor by -0.004 per purchase, clamped at 0.920) for sharper turning and faster braking on slippery tiles.
     - **Kinetic Cannon Charge** (150⚡ set fixed price): Bullet-time time freeze with Angry Birds style dotted trajectory aiming; slingshots player at 2150 px/s with frictionless air hockey puck physics and 0.92 elastic bank shot ricochets. (HUD indicator above head removed; charge count tracked and displayed in shop/toasts).
     - **Enterprise Server Node** (1000⚡ fixed price): Hot-swap chassis to replace and rebuild an exploded server node back to 100% operational uptime.
   - Removed Legacy Items: Overclock Thrusters, Mag-Grip Stabilizers, Auto-Patch Nanobots, and Thermal Coolant Flush have been removed.

10. **Critical Overheat, 45s Explosion & Enterprise Replacement Chassis**:
    - **No Teleporting / Recentering**: All quick reset/teleport buttons and keybinds have been completely removed.
    - **45-Second Critical Countdown**: When a server suffers a fault (Cable Disconnect, Auth Lockout, or Hard Reboot), an internal 45-second timer begins ticking (multi-rack chain wires have 90s, and server bugs have 30s). Its on-rack countdown bar depletes and warning sparks emit.
    - **Catastrophic Explosion**: If 45 seconds elapse without the player solving the fault (or 90s for chain wires, 30s for server bugs), the server explodes violently with 55 multi-hue fire particles, WebAudio bass boom, and heavy camera screen shake.
    - **Permanent Uptime Drag**: Exploded racks become charred ruins (`isDestroyed: true`) emitting periodic smoke. Their uptime is permanently locked to 0%, dragging down global warehouse uptime integrity and preventing high uptime dividends. Off-screen radar arrows pointing to destroyed servers are suppressed to prevent HUD clutter.
    - **Expensive Replacement**: An exploded server cannot be healed by normal means. It must be replaced by deploying an **Enterprise Server Node Chassis** (cost: 1000 ⚡, configurable via `CONFIG.ERRORS.REPLACEMENT_COST`), either by on-foot inspection with `[E]` or through the IT Supply Depot Shop.

11. **Progressive Difficulty & DEFCON Escalation**:
    - **Escalation Curve**: Fault interval gradually drops from `9.0s` down to `3.2s` over `210s` (3.5 minutes) of gameplay (`CONFIG.DIFFICULTY`).
    - **Concurrency Ceiling**: Max active concurrent faults scales dynamically from 2 up to 6.
    - **HUD Threat Readout**: Color-coded DEFCON rating displayed live in the top bar:
      - `DEFCON 5 // STABLE` (green)
      - `DEFCON 4 // ELEVATED` (cyan)
      - `DEFCON 3 // HIGH` (amber)
      - `DEFCON 2 // SEVERE` (orange)
      - `DEFCON 1 // CASCADE CRITICAL` (pulsing crimson)

12. **Multi-Computer Cord Chaining (`MULTI_CABLE_CHAIN`)**:
    - **Dynamic Daisy-Chain Bus Fault**: Racks trigger a multi-node bus corrupt error requiring a cord to be extended across a random length from 3 to 8 servers (e.g. Rack A ➔ Rack B ➔ ... ➔ Rack N).
    - **Active Chain Lighting**: Target servers you chain to **ONLY turn green** (`#00ff9d`) while actively holding their chain (`this.activeCable`). Before grabbing the cable or when dropped, destination servers remain visually normal.
    - **Hop Snapping**: Walking up to each sequential green target hop and pressing `[E]` locks that segment into the permanent bus (`MultiHopCable`), plays an intermediate chime with emerald sparks, and illuminates the next target hop green.
    - **Scaled Reward**: Restoring the full chain awards scaled credits based on chain length (`30 + (totalNodes * 20) ⚡`, awarding between +90⚡ for 3 servers up to +190⚡ for 8 servers) and resets uptime across the entire chain.
    - **Dropping/Reeling**: Pressing `[Q]` safely clears uncompleted segments, reels the cord back to origin, and un-highlights target servers.

13. **5-Second Hold-to-Reboot (`HARD_REBOOT`)**:
    - **Kernel Panic Freeze**: Servers encounter a thermal lockup requiring manual physical breaker restart.
    - **Proximity Hold**: Player must slide into proximity and hold `[E]` for 5 continuous seconds (`CONFIG.ERRORS.REBOOT_HOLD_TIME: 5.0`).
    - **Momentum Challenge**: Because the data center floor is slippery (`FRICTION: 0.982`), the player must skillfully brake with `[SPACE]` to avoid drifting out of range.
    - **Live Audio & Meter**: As `[E]` is held, a charging oscillator whines upward (160Hz ➔ 880Hz), electrical cyan sparks emit, and an on-rack recharge meter fills.
    - **Discharge Penalty**: Releasing `[E]` or drifting out of range prematurely resets progress with an audible shutdown discharge.
    - **Completion**: Completing the 5-second hold resets the server to 100% uptime and awards `+70 ⚡`.

14. **Kinetic Cannon Slingshot & Air Hockey Puck Mechanics (`CANNON`)**:
    - **Bullet-Time Freeze**: Pressing `[F]` completely freezes world time — racks, countdown timers, and particle physics halt while aiming.
    - **Angry Birds Dotted Line Trajectory**: Animated glowing dots march outward along the launch vector for the first ~440px. Raycasts against nearby server racks and world walls dynamically predict and draw bank-shot bounce reflections.
    - **Air Hockey Table Glide & Bank Shots**: Firing (via Left Click or `[SPACE]`/`[ENTER]`) unleashes the player at 2150 px/s with near-zero drag friction (`0.997`). Collision restitution against server racks and world perimeter walls jumps to `0.92`, causing the cart to ricochet energetically across aisles with authentic air-hockey acoustic clacks and cyan sparks.
    - **Shop & Inventory**: Available in the IT Supply Depot for 150 ⚡ per charge (set fixed price). The player starts with 1 free starter charge. Cancelling with `[ESC]` preserves the charge. The floating HUD indicator above the player's head has been removed.

15. **Unified Bottom Toast Notification System**:
    - **Bottom Notification Placement**: All in-game incident and fault alerts (e.g. `⚠️ FAULT AT RACK 53 [30s UNTIL EXPLOSION] ➔ RUN CABLE`, multi-chain corruptions, power breaker reboots, and auth lockouts), as well as action updates (cable grabbed/dropped, chassis rebuild, item purchases), pop up in the bottom status bar (`.hud-bottom-bar`) between the controls legend and the shop button.
    - **Come In and Leave Auto-Dismiss**: Notifications pop in smoothly with `@keyframes toast-pop-in`, remain visible for 3.5 seconds, and cleanly auto-dismiss (`hidden`), ensuring the player character and data center floor remain completely unobstructed.
    - **Dynamic Urgency Scheme**: Glassmorphic dark badge (`rgba(8, 14, 26, 0.94)` with `backdrop-filter: blur(12px)`), color-coded glow borders (amber for warning/faults, crimson for critical errors, emerald for links/rewards, cyan for cannon/general), animated icons, and text overflow protection.

16. **Main Menu, Operations Manual Tutorial, & Pause System**:
    - **Cyber Main Menu**:
      - Launches on initial page load with title `CABLED IN`, NOC Emergency Response Protocol branding, feature highlights (Low-Friction Drift, 30s Critical Overheat, IT Supply Depot), and controls legend.
      - **Live Warehouse Backdrop**: The game canvas runs an ambient camera pan across the warehouse rows behind a blurred glassmorphic overlay while incident timers and player inputs remain safely paused.
      - **Audio Autoplay Compliance**: Clicking `▶ START SHIFT [PLAY]` or `📖 OPERATIONS MANUAL [TUTORIAL]` initializes the Web Audio API context on first interaction.
    - **Interactive Facility Operations Manual (7-Slide Tutorial Modal)**:
      - Accessible directly from the Main Menu (`#btn-menu-tutorial`), in-game bottom bar (`MANUAL [H]`), or the pause screen.
      - Includes tabbed navigation, previous/next buttons, and interactive progress dots across 7 comprehensive operational modules:
        1. **Moving & Momentum Drift**: Explains slippery raised floor physics (`FRICTION: 0.982`), carrying momentum through turns, and navigating slalom cross-aisles.
        2. **Stopping & Spacebar Braking**: Explains how holding `[SPACE]` deploys hydraulic floor anchors (`BRAKE_FRICTION: 0.88`) to stop immediately and line up with racks.
        3. **IT Supply Depot & Powerups**: Details earning Data Credits (⚡) and catalog upgrades: High-Voltage Energy Drink (+35 px/s top speed), Neodymium Floor Magnet (enhanced grip/braking), Kinetic Cannon Slingshot (`[F]` air-hockey puck launch), and Enterprise Replacement Chassis (1000 ⚡).
        4. **Error 1: Connect Wire (`CABLE_DISCONNECT`)**: Crimson blinking rack; press `[E]` to grab patch cable, drift across aisles following the emerald beacon to the destination server, and press `[E]` to plug in and restore uptime (`+60 ⚡`); `[Q]` drops cable.
        5. **Error 2: Get Code & Auth Override (`AUTH_LOCKOUT`)**: Amber blinking rack; drift to failing rack and press `[E]` to scan 4-digit PIN into HUD clipboard; slide to South NOC Desk, press `[E]` to open keypad terminal, type PIN, and submit (`+75 ⚡`).
        6. **Error 3: 5-Second Hold Reboot (`HARD_REBOOT`)**: Cyan frozen rack; slide into proximity, hold `[E]` continuously for 5.0 seconds while counter-braking with `[SPACE]` to stay in range as the charge oscillator whines upward to restart (`+70 ⚡`).
        7. **30s Critical Overheat Hazard**: Explains the 30-second ticking clock before server racks explode into ruins, permanently locking uptime to 0% unless replaced with an Enterprise Chassis.
      - On the final slide, a prominent emerald `START SHIFT ▶` button launches directly into the shift.
    - **Pause Modal System**:
      - Pressing `[ESC]` or clicking the in-game `PAUSE [ESC]` button freezes game clocks, thermal countdowns, and cart physics.
      - Provides options to `RESUME SHIFT [ESC]`, open `OPERATIONS MANUAL [H]`, or `RETURN TO MAIN MENU`.

17. **Corrupted Bug Boss & Wire-Wrapping Restraint Mechanic**:
    - **10-Minute Breach**: After 10 minutes of elapsed gameplay (`CONFIG.BOSS.TRIGGER_TIME: 600`), an enormous cyber Bug Boss breaches violently from a central server rack.
    - **Slower Difficulty Escalation**: Threat ramp duration stretched to 600 seconds (`RAMP_DURATION: 600`), initial spawn interval relaxed to 14.0s (ramping down to 4.5s), and initial max concurrent errors set to 1 (scaling up to 5).
    - **Dev Shortcut (`[B]`)**: Pressing `[B]` during gameplay advances the shift clock directly to 10:00 and immediately triggers the Bug Boss emergence sequence. Shop modal toggle remapped to `[K]`.
    - **Containment Wire Restraint Mechanic**:
      - The boss's host server rack illuminates with a green containment beacon and prompt (`[E] GRAB CONTAINMENT WIRE`).
      - To defeat the boss, the player must grab this wire, skate into proximity, and wrap the wire around the boss 3 to 5 times (`CONFIG.BOSS.MIN_WRAPS: 3`, `MAX_WRAPS: 5`).
      - **Bidirectional Wrapping & Loop Reversal/Unwinding**:
        - Supports coiling either **Clockwise (CW)** or **Counter-Clockwise (CCW)**. The initial circling direction sets the active winding polarity.
        - If the player reverses movement direction after completing loop(s) or having partial progress in one direction, the wire unwinds: the in-progress angle depletes, and if it crosses zero, completed wraps decrement (`boss.completedWraps--`), emitting sparks, camera rumble, an acoustic unspool sweep (`playBossWrapUnwind()`), and a toast notification (`↩️ COIL UNWOUND! [X/Y]`).
        - Once all coils in that direction are completely unwound back to 0, continuing in the reverse direction dynamically flips wrap direction (`wrapDirection = -wrapDirection`), allowing the player to seamlessly begin wrapping in the opposite direction.
      - Each full 360-degree revolution cinches a visible high-voltage wire coil onto the bug's thorax, triggering electrical sparks, acoustic cinches, direction indicator toasts (`[CLOCKWISE]` / `[COUNTER-CLOCKWISE]`), and filling the Boss HUD restraint track.
    - **Player Health Bar & Boss Attacks**:
      - Player has an active System Integrity health meter (100 HP) in the HUD with damage vignette screen flashes and 1.2s invulnerability frames.
      - Boss possesses an AI combat state machine: Stalking crawl, telegraphing Lunge Dash (25 damage), Static EMP Ring Discharges (15 damage), and Melee Chassis Contact (20 damage).
      - Defibrillator Fallback: If player HP drops to 0, an emergency defibrillator reboots the cart at the South NOC Master Console with 75 HP.
    - **Incident Suspension & Post-Boss Fault Purge / Crash Overload**:
      - Existing errors continue their 30s thermal timers during the boss fight, but no new faults spawn.
      - Defeating the boss triggers a massive explosion, awards `+500 ⚡`, immediately reels in and frees the player's hands from any active restraint tether (`dropActiveCable(true)`), unlocks the Quantum Teleporter Kit, and overloads 2-3 crash-damaged servers (`triggerRackCrashFault`).
      - Fail-safe interaction handling automatically releases obsolete restraint tethers so the player can immediately pick up network patch cables with `[E]` and restore overheated crash nodes.

18. **Post-Boss Rogue Bug Infestation & Server Destruction Rampage**:
    - **Post-Boss Incident Type (`BUG_INFESTATION`)**:
      - Once the Corrupted Bug Boss is defeated (`this.bossDefeatedOnce = true`), rogue cyber bugs start emerging from computers across the warehouse (~28% roll during incident generation).
    - **Computer Breach & Autonomous Target Seeking**:
      - A small cyber bug crawls out from an origin server rack with alarm sirens, screen camera rumble, and red toxic glitch sparks.
      - It automatically acquires a living target server rack across the warehouse and scuttles directly towards it at 180 px/s with authentic insect leg locomotion, lateral wiggling, glowing red eyes, and toxic particle trails.
    - **Catastrophic Destruction & Continuous Rampage Loop**:
      - When the small bug reaches its target server, it crawls inside and triggers an immediate explosion (`targetRack.explode(game)`), reducing the node to charred 0% uptime ruins with screen shake, fire particles, and alarm audio.
      - **CRITICAL RAMPAGE MECHANIC**: The bug DOES NOT DIE or stop after destroying one server! If not crushed by the player, it immediately locks onto the next random living server and continues scuttling across aisles to destroy it, repeating indefinitely until neutralized.
    - **Momentum-Based Player Squash Mechanic**:
      - The player must slide their cart directly into the scuttling bug (`crushDistance: ~37px`).
      - Running it down crushes the bug with a heavy acoustic crunch/squish sound (`playBugSquish()`), screen shake, neon-green cyber bug guts explosion, and awards `+85 ⚡` Data Credits.
    - **Off-Screen Radar Warning Beacon**:
      - Clamped HUD edge radar displays a distinct magenta/crimson beacon pointing towards active rogue bugs (`🐛 SQUISH BUG ➔ RACK-XX`), with dynamic distance readouts to help the player track and intercept it.
    - **Dev Shortcut Key (`[N]`)**:
      - Pressing `[N]` during gameplay instantly spawns a rogue small bug from a random living server for rapid testing and debugging.

19. **Unique Quantum Teleporter Item & Post-Boss Reward**:
    - **Post-Boss Acquisition**:
      - Purging the Corrupted Bug Boss awards the exclusive, permanent prototype item: the **Quantum Teleporter Kit**.
      - Status is tracked live in the HUD tray (`.active-buffs-container`), cycling dynamically from `[PRESS T FOR NODE α]` to `[PRESS T FOR NODE β]`, and finally `[TELEPORT LINK ONLINE]`.
    - **Permanent 2-Node Placement Flow (`[T]`)**:
      - **First Press (`[T]`)**: Permanently deploys **Node Alpha [α]** (`#00f3ff`) at the player's coordinate with rising quantum chime audio (`playTeleportDeploy(0)`), digital sparks, and screen shake.
      - **Second Press (`[T]`)**: After moving across the warehouse (min distance: 120px), deploys **Node Beta [β]** (`#e024c3`) with harmonic resonant chords (`playTeleportDeploy(1)`), quantum shockwaves, and camera rumble.
      - Once placed, both nodes remain permanently fixed on the data center floor for the remainder of the game session.
    - **Instant Subspace Teleportation**:
      - **Automatic Step-On**: Gliding or drifting into a teleporter pad's activation circle (`dist < 30px`) immediately initiates a subspace warp to the counterpart pad.
      - **Manual Proximity Key (`[E]` / `[T]`)**: Pressing either key within `52px` of a node triggers the teleport jump.
      - **Visual & Acoustic Warp Feedback**: Origin pad triggers quantum implosion particles; destination pad detonates expanding shockwave rings and 50+ cyan/magenta sparks; the camera snaps smoothly to destination with visceral shake (`16px`); the viewport flashes with a custom cyan/violet warp vignette (`.damage-vignette.warp-flash`); and a deep frequency-dive WebAudio sweep plays (`playTeleportWarp()`).
      - **Cable Compatibility**: Trailing patch cables are cleanly re-anchored to the player's new position upon teleporting, avoiding physics snapping.
      - **Cooldown & Recharging Ring**: Internal 1.2s cooldown with an on-pad arc sweep indicator prevents infinite bouncing.
    - **Warehouse-Wide Off-Screen Radar Tracking**:
      - Clamped HUD edge radar displays color-coded beacons pointing directly toward off-screen nodes:
        - Cyan beacon: `🌀 NODE α (XXm)`
        - Magenta beacon: `🌀 NODE β (XXm)`
    - **Dev Shortcut Key (`Shift + T`)**:
      - Pressing `Shift + T` during gameplay grants the Quantum Teleporter Kit immediately for testing without waiting for or defeating the boss.

20. **Infinite 10-Minute Boss Escalation, New Incident Errors & Hardware Build Synergies**:
    - **Infinite 10-Minute Boss Wave Schedule**:
      - Every 10 minutes of elapsed shift time (`10:00`, `20:00`, `30:00`, `40:00`, `50:00`...), an alarm siren blares and an emergency boss encounter breaches from a central server rack.
      - Incident timers on existing faults continue ticking, but new standard incidents are suspended during the boss encounter.
      - Defeating any boss purges and restores all active errors on living server nodes to 100% uptime, clears the boss host rack, and awards progressive Data Credits (`500 * Wave ⚡`).
      - **Dev Shortcut Key (`[B]`)**: Pressing `[B]` advances the shift clock and immediately spawns the next boss wave (`Wave 1 ➔ Wave 2 ➔ Wave 3 ➔ Wave 4 ➔ Wave 5...`).
    - **Boss Wave Catalog & Mechanics**:
      - **Wave 1 (10:00) — Corrupted Bug Boss**:
        - Restraint: Containment Wire (`#00ff9d`).
        - Mechanics: Stalking crawl, telegraphing lunge dash (25 DMG), static EMP ring discharge (15 DMG), melee chassis contact (20 DMG).
        - Error Unlocked: `BUG_INFESTATION` (Rogue small bugs breach and rampage to destroy living servers).
        - Permanent Reward: **Quantum Teleporter Kit** (Deploy Node α and Node β to warp instantaneously).
      - **Wave 2 (20:00) — Thermal Golem Titan**:
        - Restraint: Cryo Coolant Hose (`#00f3ff`).
        - Mechanics: Molten magma core, ground thermal shockwave stomps (20 DMG), high contact density (25 DMG).
        - Error Unlocked: `COOLANT_LEAK` (Cryogenic pipe fractures spawn slippery ice slicks; player must hold `[E]` for 3.5s to seal the valve, awarding `+80 ⚡`).
        - Permanent Reward: **Cryo Deflector Shield** (Passive icy barrier that absorbs lethal chassis damage every 45s with freezing frost shatter).
      - **Wave 3 (30:00) — Spectral Daemon Anomaly**:
        - Restraint: Faraday Grounding Cable (`#c084fc`).
        - Mechanics: Dimensional phasing (alternates between visible and ethereal cloaking), telemetry distortion, telepathic phantom blasts (18 DMG).
        - Error Unlocked: `PHANTOM_GLITCH` (Spawns 2 holographic decoy server nodes with corrupt PINs; player must identify the authentic server, scan its PIN, and submit it at the South NOC Desk to dispel the anomaly, awarding `+90 ⚡`).
        - Permanent Reward: **Phase Dash Module** (Pressing `[SHIFT]` triggers an instantaneous subspace phase warp across 220px with glitch particles and 3.5s cooldown).
      - **Wave 4 (40:00) — Titan Colossus Fortress**:
        - Restraint: Heavy SCRAM Bus Cable (`#f59e0b`).
        - Mechanics: Massive dual-turret cyber fortress, rotational EMP flak mortar sweeps (22 DMG), chassis armor deflection.
        - Error Unlocked: `NETWORK_WORM` (Self-replicating cyber pathogen; if not cleansed within 12.0s, replicates and infects the nearest healthy server node; holding `[E]` for 2.5s purges the worm, awarding `+85 ⚡`).
        - Permanent Reward: **Nanotech Auto-Repair Hub** (Autonomous nanite swarm that passively regenerates cart health at +3 HP/s).
      - **Wave 5+ (50:00+) — Procedural Apex Entities**:
        - An infinite, procedural escalation engine that generates uniquely named titans (e.g. `VOID MONOLITH // APEX`, `NEXUS HYDRA // OVERLORD`, `CHRONO BEHEMOTH // PRIME`) with shifting HSL color palettes, dynamically generated restraint cables, orbiting defense satellites, compound attack patterns, and enrage acceleration below 50% restraint wraps.
        - Scaled Defeat Rewards: `500 * Wave ⚡` Data Credits plus permanent stat overclocks cycling between:
          - Maximum System Integrity boost (`+25 Max HP` with full heal).
          - Maximum Velocity boost (`+50 px/s` top drift speed).
          - Free starter charge of Kinetic Cannon Slingshot.
    - **IT Supply Depot Build Synergies (14 Hardware Items across 3 Archetypes)**:
      - Modal includes category filter tabs (`ALL HARDWARE`, `DRIFT VELOCITY`, `COMBAT ENFORCER`, `NETOPS ARCHITECT`) and an active build synergy tracker banner.
      - **Drift Velocity Build**:
        - Hardware: High-Voltage Energy Drink (+35 px/s speed), Neodymium Floor Magnet (enhanced grip/braking), Liquid Nitrogen Injector (`[SHIFT]` nitrous thrust with blue flames), Slalom Precision Springs (+25% rebound speed boost on rack bounce), Teflon Coated Skids (ultra-low drift friction `0.988`).
        - Synergies:
          - *Bronze (2 items)*: +15% Nitrous boost duration.
          - *Silver (3 items)*: +25 px/s permanent top velocity ceiling.
          - *Gold (4 items)*: Nitrous thrust leaves frictionless neon drift trail and cleanses collision stun.
      - **Combat Enforcer Build**:
        - Hardware: Kinetic Cannon Slingshot (`[F]` bullet-time air hockey launch), Spiked Chassis Bumper (+80% squash hitbox, 40 ram damage, +50 Max HP), EMP Shockwave Emitter (`[V]` pulse, 380px radius, stuns bugs/bosses), Nanotech Defibrillator Core (auto-revives at 100 HP on chassis destruction).
        - Synergies:
          - *Bronze (2 items)*: +10% EMP pulse radius and shockwave knockback.
          - *Silver (3 items)*: Kinetic Cannon starts with +1 extra charge and recovers 1 free charge on every boss defeat.
          - *Gold (4 items)*: Crushing rogue small bugs heals the cart by +15 HP.
      - **NetOps Architect Build**:
        - Hardware: Super-Conductive Reel (auto-snaps patch cables within 120px), Hex Diagnostic Decoder (180px PIN scan radius, green NOC keypad digit highlights), Autonomous Patch Drone (patrols warehouse, clears nearby faults and accelerates reboot holds), High-Yield Data Bonds (passive dividend of +35 ⚡ / +70 ⚡ every 30s), Enterprise Replacement Chassis (hot-swap chassis to restore exploded servers).
        - Synergies:
          - *Bronze (2 items)*: +30 ⚡ bonus credits on all error clears.
          - *Silver (3 items)*: Hold-to-reboot time reduced from 5.0s to 3.0s.
          - *Gold (4 items)*: Critical server overheat explosion timer extended from 30s to 45s.

21. **End-Phase Difficulty Escalation, Server Loss Limits & Glitched Sprite Boss**:
    - **Difficulty Scaling & Run Pacing (6-min Average / 10-15 min Master Run)**:
      - **3-Minute Boss Cadence**: Boss encounters now trigger every 3 minutes of elapsed shift time (`CONFIG.BOSS.TRIGGER_TIME: 180s`, `360s`, `540s`, `720s`...).
      - **Threat Ramp Curve**: `CONFIG.DIFFICULTY.RAMP_DURATION: 360s` (threat reaches peak intensity at the 6-minute mark). Spawn interval drops from 12.0s down to 3.5s, and peak concurrent faults scale to 6 active errors.
      - **Developer Shortcut (`[B]`)**: Pressing `[B]` advances the shift clock to the next 3-minute boundary (`nextWave * 180s`) to immediately spawn the next boss wave for testing.
    - **Definitive Loss & Game Over Conditions**:
      - **Boss Combat Permadeath**: If player cart integrity drops to 0 HP while any boss is alive (`activeBoss?.isAlive`), emergency defibrillator revives are disabled and the game ends in an immediate loss (`BOSS_DEFEAT` Game Over: *"☠️ MAINTENANCE CART DESTROYED BY [BOSS NAME]"*).
      - **Server Loss Limits**:
        - **Beginner Deployment (50 servers)**: Losing **10 servers** to thermal explosions triggers an immediate catastrophic facility collapse (`SERVER_LOSS_LIMIT` Game Over).
        - **Classic Main Warehouse**: Losing **20 servers** triggers an immediate catastrophic facility collapse (`SERVER_LOSS_LIMIT` Game Over).
      - **Telemetry & HUD Tracking**: Live telemetry modal displays destroyed server tracking (`SERVERS LOST: X / MAX`), and Game Over modals dynamically articulate the exact cause of defeat.
    - **Glitched Sprite Boss (Kinetic Cannon Ram Mechanic)**:
      - **Entity & Visuals**: A hyper-corrupted, chromatic aberration glitch entity rendered across multi-pass cyan, magenta, and white channels with a flickering 12x12 matrix core, CRT scanlines, and floating hex/binary runes.
      - **Kinetic Cannon Ramming (6 Hits Required)**:
        - The boss cannot be wrapped or damaged by standard tools. Defeating it requires ramming directly into it with the **Kinetic Cannon air-hockey puck launch** (`[F]`, `cannonPuckTimer > 0`) **6 separate times** (`hitsRequired: 6`).
        - Each direct ram hit triggers dynamic camera shake, electrical glitch blast sounds (`playGlitchHit()`), ricochets the player backward, and decrements the boss's 6-segment health track.
        - Colliding with the boss without active cannon puck glide inflicts 20 HP contact glitch damage (which can trigger lethal boss defeat).
      - **Emergency Supplies Closet Cannon Charges (30s Dispenser Cooldown)**:
        - While the Glitched Sprite Boss is present in the warehouse, the player can resupply Kinetic Cannon ammo directly at the Facility Supplies Closet.
        - **30-Second Recharge Cycle**: Dispenser is limited to **1 emergency charge every 30 seconds** (`CONFIG.CANNON.EMERGENCY_COOLDOWN: 30.0`).
        - Attempting to draw before the 30-second cycle elapses plays an acoustic terminal denial tone and displays a toast with the remaining seconds (`⏳ EMERGENCY AMMO DISPENSER RECHARGING: Xs REMAINING!`).
        - When cooling down, the floating closet prompt updates to `[E] AMMO RECHARGING (Xs)` in amber, and the Supplies Depot modal card reflects the real-time recharge countdown on a disabled button (`⏳ RECHARGING (Xs)`).
    - **Bright Blue World Perimeter Wall (`#00f3ff` & `#38bdf8`)**:
      - Replaced the crimson red world barrier with vibrant high-visibility neon electric cyan (`#00f3ff`) and bright sky blue inner cushion rails (`rgba(56, 189, 248, 0.85)`), featuring cyan glow shadows (`rgba(0, 243, 255, 0.75)`).
      - Harmonies seamlessly with the cart's electric cyan wall bounce rings, laser trajectory aiming dots, and cyber HUD accents.
    - **Anti-Zoom Full-Map Revelation Prevention (Tactical Viewport Lock)**:
      - **Maximum Tactical Viewport Hard Cap**: Hard-limited the maximum visible world area to `CONFIG.CAMERA.MAX_VIEW_WIDTH: 1500px` and `MAX_VIEW_HEIGHT: 860px` (or at most 58% / 42% of map dimensions).
      - **Dynamic Canvas Scaling (`renderScale`)**: If the browser is zoomed out (e.g. 50%, 33%, 25%) or if the window resolution is very large, `resizeCanvas()` dynamically calculates a scaling factor (`zoomScale`) and scales the 2D canvas context proportionally (`ctx.scale(dpr * zoomScale, dpr * zoomScale)`), locking the player to a focused local tactical bubble and making it physically impossible to reveal the whole map.
      - **Mouse Aiming Parity**: Cannon aiming coordinates from mouse events are automatically scaled by `1 / renderScale` to maintain pixel-perfect precision at any browser zoom level.
      - **Floor Grid Boundary Clipping**: Floor pattern drawing is strictly clipped to the facility's world rectangle, keeping exterior space deep dark void.
    - **Cable Destination Indicator De-duplication (Clean Green Target Beacon)**:
      - When picking up a patch cable on a standard cable error (`RUN_WIRE` / `CABLE_DISCONNECT`) or multi-hop bus, the redundant red fault arrow pointing toward the connected target server is automatically suppressed on the HUD edge radar.
      - Eliminates overlapping/stacked red and green radar indicators pointing to the exact same coordinates, displaying solely the clean emerald green target beacon (`TARGET: RACK_ID`).
      - On-screen, the target server's overhead directional arrow and countdown label dynamically turn emerald green (`#00ff9d` / `[TARGET]`), giving the player an unambiguous visual beacon to plug into.

22. **Standard Reboot Errors: Terminal Breaker Knife Pull Switch & 5s Reboot Shutdown Requirement**:
    - **Literal Knife Breaker Pull Switch Apparatus**:
      - For reboot errors (`RESTART_REQUIRED` / `HARD_REBOOT`), the Master NOC Terminal features an industrial knife breaker switch panel (`#knife-switch-apparatus`).
      - Features dual heavy copper contacts (`480V LIVE VOLTAGE` top jaws, `BREAKER OPEN // SHUT DOWN` bottom jaws), an industrial hazard-striped pull handle (`#knife-handle-grip`), and animated directional indicators.
      - **Safety Interlock**: Attempting to pull the lever before entering the server's authentic 4-digit PIN triggers a mechanical rattle/shake animation (`.locked-shake`), plays a warning buzzer, and displays `❌ SAFETY INTERLOCK: ENTER 4-DIGIT PIN TO UNLOCK LEVER!`.
      - **PIN Verification & Lever Unlock**: Entering the 4-digit PIN (or pressing Enter / ENTER on virtual keypad) authenticates the code, unlocks the lever (`PULL DOWN`), and prompts the player to pull the lever. Entering PIN does NOT automatically toggle the switch—the player must physically pull the switch down (via click, downward mouse/touch drag, or `[Space]`).
      - **Breaker Shutdown Action**: Pulling the lever down snaps the blades into the lower jaws (`.knife-switch-lever.on`), turns status indicators to emerald green (`SHUT DOWN`), executes `rack.shutdownBreaker()`, sets `isShutdown = true` and `rebootAllowed = true`, halts the explosion countdown timer, spawns electrical sparks, and plays heavy breaker clatter audio.
    - **Enforced 5-Second Hold-to-Reboot Lockout**:
      - Players are strictly forbidden from holding `[E]` for 5 seconds to reboot a server until they have flipped the breaker switch to shut down the server in the Master NOC Terminal.
      - Approaching a reboot-required server prior to terminal breaker shutdown displays a red floating warning badge: `🛑 NOT SHUT DOWN ➔ PULL SWITCH AT TERMINAL [PIN: ...]`.
      - Pressing or holding `[E]` while the server is still running blocks reboot charging, copies the server's PIN to the HUD memo, plays a fail buzzer, and shows a toast warning directing the player to the NOC Terminal.
      - Only after the terminal switch has been pulled down to shut down the server does the prompt change to `⚡ HOLD [E] TO REBOOT (5.0s)`, allowing the 5-second power-on charge cycle.

23. **Terminal Redirect Power System (Bug & PIN Error Remote Override)**:
    - **High-Voltage Power Redirection Button**:
      - The Master NOC Terminal includes a high-voltage `REDIRECT POWER` button (`#btn-terminal-redirect-power`) with subtitle `OVERRIDE PIN ERRORS & PURGE BUG INFESTATIONS [G]`.
      - Can be activated directly via terminal button click or the `[G]` hotkey when near a rack or the NOC console.
      - Dynamically targets either the selected server or any active server in the facility suffering from:
        1. **Bug Infestations** (`SERVER_BUG`): Immediately surges high voltage to vaporize the chassis bug infestation, resolving the fault and awarding credits.
        2. **Standard PIN Errors** (`ACCESS_DENIED`, `AUTH_LOCKOUT`): Overrides authentication lockout remotely without manual PIN typing.
      - Displays live badge count of eligible fault servers (`REDIRECT POWER (X ACTIVE)`).

24. **Facility Supplies Closet Streamlining & Modal Escape Behavior**:
    - **Closet Inventory Streamlining**:
      - Removed legacy maintenance items (`first_aid` medical kit, `adrenaline` canister, and `zip_ties` / quick patch cable ties) from the Supplies Closet modal.
      - The Supplies Closet is now purely dedicated to DEFCON Boss Emergency Gear (Fire Extinguisher for Overheat Daemon, Heavy Restraint Rope for Bug Boss, Containment Wire for Catalog Bosses, and Emergency Kinetic Cannon Ammo).
    - **Escape Key Closet Exit Isolation**:
      - Pressing `[Escape]` while browsing the Supplies Closet modal cleanly exits the closet (`closeSuppliesModal()`) and returns the player to active gameplay.
      - Completely bypasses the pause menu toggle so the pause screen is never erroneously opened when exiting the closet.

25. **Interactive Step-by-Step Tutorial System, Sequential Glowing Arrows & Comedic Climax**:
    - **Interactive Tutorial Mode (`[🎓 PLAY INTERACTIVE TUTORIAL]`)**:
      - Accessible directly from the cyber Main Menu primary action row and the in-game Pause Menu (`#btn-menu-interactive-tutorial`, `#btn-pause-interactive-tutorial`).
      - Starts a clean tutorial run on the Beginner Deployment warehouse map with isolated error pacing, starting funds, and starter Kinetic Cannon ammo.
    - **Freeze-Frame Glowing Arrow System & Sequential Progression**:
      - Whenever a new mechanic or aspect of the facility is presented, the entire game engine completely freezes (halting cart momentum, server explosion countdown timers, and boss combat attacks).
      - Animated glowing neon arrows (`#00f3ff`, `#00ff9d`, `#ffb800`, `#ff2a55`) point directly at targets with pulsing target halos, bouncing trajectory chevrons, and energetic drop shadows.
      - Arrows appear one by one; the player presses `[SPACE]` or **Left Click** to advance to the next arrow until the explanation phase completes and unlocks active practice.
    - **Child-Friendly ("Explain Like You're 6") Dialogue Cards & Floating HUD**:
      - Floating arcade guide card (`#tutorial-guide-card`) featuring mascot mascot 🤖 **CHIPPY THE CABLE CART**.
      - High-contrast, friendly explanations with clear key pill badges (e.g. `[W][A][S][D]`, `[SPACE]`, `[E]`, `[F]`, `[K]`, `[P]`, `[T]`), teaching the game intuitively.
    - **Comprehensive Curriculum Across 11 Guided Lessons**:
      1. **Cart & Momentum**: Explaining the slippery ice rink floor and drifting with WASD / Arrow keys.
      2. **Hydraulic Anchor Braking**: Holding `[SPACE]` to stop immediately on slippery tiles.
      3. **Rubber Bumper Ricochets**: Bumping into server racks and neon electric perimeter walls.
      4. **Error 1 — Standard Wire Bus (`CABLE_DISCONNECT`)**: Grabbing loose patch cords at red racks and plugging into emerald target nodes with `[E]`.
      5. **Error 2 — 4-Digit PIN Auth Lockout (`AUTH_LOCKOUT`)**: Reading PINs on foot and authorizing at the Master NOC Terminal Desk.
      6. **Error 3 — 5-Second Hold Reboot (`HARD_REBOOT`)**: Pulling the knife breaker switch at the terminal desk, then holding `[E]` + `[SPACE]` for 5.0 seconds at the frozen server.
      7. **Error 4 — Daisy Chain Wire (`MULTI_CABLE_CHAIN`)**: Connecting sequential servers in a 3-node bus chain.
      8. **Facility Supplies Closet**: Approaching the South locker and pressing `[E]` to inspect boss-hunting tools and emergency gear.
      9. **IT Supply Depot Shop**: Opening the shop (`[K]` or kiosk) and spending Data Credits on permanent upgrades.
      10. **Kinetic Cannon Slingshot**: Pressing `[F]` to enter bullet-time freeze, aiming dotted trajectory, and launching like a supersonic air hockey puck.
      11. **First Boss Battle (Corrupted Bug Boss)**: Grabbing the Heavy Restraint Rope and coiling 3 circles around the Bug Boss to neutralize it.
    - **Apex Powerup Requisition Walkthrough (3 Sequential Arrows)**:
      - Upon boss defeat, `boss-reward-modal` opens with 3 guaranteed choices:
        1. **Quantum Subspace Teleporter Kit** (`teleporter`)
        2. **Portable Field NOC Terminal** (`portable_terminal`)
        3. **Shop Clearance & Limit Overclock** (`shop_expansion`)
      - The tutorial freezes and guides the player with 3 sequential arrows explaining each item's superpower in simple language before unlocking card selection.
    - **Dedicated Hands-On Training for Chosen Powerup**:
      - **Teleporter**: Guides deploying Node Alpha (`[T]`), skating across the floor to place Node Beta (`[T]`), and stepping on the pad to warp instantly.
      - **Portable Terminal**: Guides dropping the mini console on the floor (`[P]`), accessing it on-the-fly (`[E]`), and packing it up (`[P]`).
      - **Shop Clearance**: Guides opening the store (`[K]`) to inspect the unlocked Cryo Deflector Shield and boosted purchase caps.
    - **30-Second Practice & Comedic Relief Detonation Climax**:
      - After powerup training, a 30-second calm calibration timer counts down while the player glides around freely.
      - At 30 seconds, the game pauses with a comedic gold-bordered greeting banner:
        **"Well it looks like you're ready to go! Good Luck! 😄👍"**
      - All 50+ server racks in the warehouse immediately suffer cascading critical overheating faults!
      - Racks violently detonate one after another in a hilarious, runaway chain explosion sequence with screen shake, firework debris, and funny panic toasts (`"💥 RACK-XX DETONATED!"`, `"🔥 THIS IS FINE! EVERYTHING IS FINE! 🔥"`).
      - Concludes with the player cart being comically overwhelmed, triggering a custom Graduation Screen (*"🎓 TUTORIAL COMPLETE // GRADUATION CERTIFIED! YOU SURVIVED THE TUTORIAL... ALMOST!"*) with a button returning directly to the Main Menu.

26. **Merged Updated Features, Wave 4 & 5 Bosses, Tactical Firewall, Heavy Carry Physics, Medkit, Sentry Drone Upgrade, Tri-Link Powerup & Reboot Scan Fix**:
    - **Server Upgrading (`isUpgraded`)**:
      - Holding `[E]` or Left Click continuously for **15.0 seconds** on any healthy server rack costs `50 ⚡` and upgrades it (`★` gold/cyan/purple glowing rack).
      - Upgraded servers have a **40% lower relative error chance** (`pickRackWithUpgradeWeight`, weight `0.6x`) and gain **+5 seconds extra fault buffer** on all error types (including `SERVER_CORRUPTED_FILE`, giving 65s). Persists across save/load.
    - **Reworked Streamlined NOC Terminal & Reboot Scan Requirement Bug Fix**:
      - Scanning a failing rack on foot with `[E]` marks `hasBeenInspected = true` (`isRevealed = true`) without requiring 4-digit PIN typing.
      - Clicking or pressing `[E]` at the NOC Desk or Portable Field Terminal immediately fixes scanned PIN lockouts (or shuts down Bug/Virus servers); holding Click or `[E]` for **3.0 seconds** fixes scanned Power/Reboot faults.
      - **Bug Fix**: Unscanned `RESTART_REQUIRED` / `HARD_REBOOT` (and PIN) racks are strictly rejected at the terminal until scanned on foot with `[E]`.
    - **Level 1 Auto-Tutorial with Skip Option & Full Run Reset on Death**:
      - Starting Beginner Deployment (`beginner`) launches the interactive tutorial with a `SKIP TUTORIAL ⏭️` button (`#tg-btn-skip`).
      - `resetRunState()` & `Player.reset()` completely wipe all active bosses (Waves 1–5), projectiles, glitch pulses, deployed Firewalls, powerups, upgrades, companions, and gadgets on death (`triggerGameOver`) and fresh start.
    - **Heavy Carry Slowdown (`-30%` Speed & Acceleration) & Return-to-Closet / Stow**:
      - Carrying heavy Supplies Closet gear — Fire Extinguisher (`hasFireExtinguisher` / `hasCryoCanister`) or Heavy Restraint Rope (`RestraintRope` / `RackRestraintRope` / `ContainmentWire`) — reduces player top speed and acceleration by 30% (`CONFIG.CLOSET_GEAR_SLOW_MULTIPLIER: 0.70`, bypassed during Kinetic Cannon puck launches).
      - Players can return heavy gear by pressing `[E]` at the South Supplies Closet, clicking Return in the Closet modal, or stowing/dropping anytime via `[Q]` to immediately recover full speed.
    - **Supplies Closet Trauma Medkit (`300 ⚡`)**:
      - Available in the South Supplies Closet modal for `300 ⚡`, instantly restoring operator HP to 100% (`player.hp = player.maxHp`).
    - **Wave 4 Boss — Corrupted File (`CorruptedFileBoss`) & `SERVER_CORRUPTED_FILE` Fault**:
      - Visualized as an animated smiley face constructed purely out of flickering green binary `0`s and `1`s, firing 3-way binary packet bursts and expanding data pulse rings.
      - **3-Phase Execution Protocol**:
        1. **Phase 1 (`TERMINAL_HOLD`)**: Hold `[E]` continuously for **10.0 seconds** at the NOC Desk or a Portable Terminal without opening the terminal modal.
        2. **Phase 2 (`ADMIN_PIN_SCAN`)**: Scan **5 highlighted server racks** (`adminTargetRackIds`) on foot with `[E]` to acquire Administrator Permission.
        3. **Phase 3 (`ROPE_WRAP`)**: Retrieve the Heavy Restraint Rope from the Supplies Closet and wrap around the boss **3 times** (`3 + variantLevel`) to execute it.
      - **Post-Boss 4 Incident (`SERVER_CORRUPTED_FILE`)**: Defeating Boss 4 unlocks Corrupted File server faults (60s countdown; dev shortcut `[4]`). Resolved by retrieving the Heavy Execution Rope (`RackRestraintRope`) from the Supplies Closet and circling the infected server rack **1 full 360° loop** (+110 ⚡).
    - **Wave 5 Boss — Hacked Trojan Horse (`TrojanHorseBoss`) & Tactical Firewall (`[R]`)**:
      - Constantly telegraphs and unleashes high-speed Kinetic-Cannon-velocity charges (`1750+ px/s`) across the warehouse, dealing heavy **45 HP** damage on impact.
      - **Tactical Firewall Counter-Weapon**: Dispensed from the Supplies Closet (`firewallCharges`, 8s cooldown). Pressing `[R]` freezes world time (`isFirewallAiming`), allowing cursor positioning and orientation rotation (`[Q]/[E]` or scroll wheel), and deploying a literal **Wall of Fire (`FirewallBarrier`)** (`Click`/`[Space]`/`[Enter]`).
      - **Fire Hazard**: Any server rack touched by a deployed Firewall immediately catches fire (`SERVER_OVERHEAT`, requiring the Fire Extinguisher).
      - **Victory**: Intercepting **3 charges** (`3 + variantLevel`) with deployed Firewalls incinerates and destroys the Trojan Horse.
    - **Sentry Auto-Patch Companion Upgrade (`hasPatchDrone`)**:
      - Tracks unlimited scanned server PINs (`this.scannedPins`) across `AUTH_LOCKOUT`, `SERVER_BUG`, `SERVER_SMALL_VIRUS`, and `RESTART_REQUIRED`/`HARD_REBOOT`.
      - Pressing `[E]` at the NOC Desk or Portable Terminal **without opening the modal** immediately auto-resolves all scanned auth lockouts, shuts down scanned bug/virus racks, and initiates an on-floor 2.5s `[E]` hold to batch-shutdown & reboot all scanned reboot racks simultaneously.
      - Also auto-plugs all carried cables simultaneously (including up to 3 Tri-Link cables).
    - **New Apex Boss Reward — Tri-Link Multi-Scanner & Reel (`tri_link_scanner` / `player.hasTriLink`)**:
      - Added to the randomized Boss Reward draft pool (and persisted in save/load data).
      - Pressing `[E]` scans up to the **3 closest** servers at once (prioritizing Boss 4 Admin PIN targets and failing racks) OR grabs and carries up to **3 simultaneous patch/chain wires** (`activeCable` + `extraCables[]`), all highlighted on-screen and on the off-screen radar.



