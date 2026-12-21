import {mountTree} from './game/talentUI';
import {budget,spent,blankTree} from './game/talentTree';
import type {CombatTempo} from './game/combatTempo';
import {mountBosses} from './game/regionalUI';
import {newRecord} from './game/regionalBoss';
import {mountCrystal} from './game/crystalUI';
import {caveXP,newCave} from './game/crystalCave';
import {createWildUI} from './game/wildUI';
import {performancePanel} from './game/performanceUI';
import {mountVault} from './game/tideVaultUI';
import {mergeVault,newVault} from './game/tideVault';
import {bindInstrumentGallery} from './game/instrumentGallery';
import {mergeOrbit,orbit,orbitComplete,type OrbitId} from './game/orbit';
import {mountOrbit} from './game/orbitUI';
import {mergeRidge,ridge,ridgeComplete,type RidgeId} from './game/resonance';
import {mountRidge} from './game/resonanceUI';
import {estuary, estuaryComplete, mergeEstuary, type EstuaryId} from './game/estuary';
import {mountEstuary} from './game/estuaryUI';
import ferryArt from './assets/estuary/kapal.webp';
import {coastalDocks} from './data/coastalRegion';
import {type ChapterMission} from './game/chapterOne';
import {createCanopyBoss} from './game/canopyBossUI';
import type {Encounter} from './game/canopyBoss';
import {createRimbaQuest} from './game/chapterOneUI';
import { mountCanopy, windJournal } from './game/canopyUI';
import { mergeCanopy, nextCanopy, type CanopyRun, type Route, type StoryMode } from './game/canopyMission';
import { crossingEntry } from './data/rimbaTrails';
import { mountTrainingArena } from './game/trainingArenaUI';
import { explorerStats, advanceExpedition, initialExpedition } from './game/trainingArena';
import { openMissionCenter } from './game/missionCenter';
import { showChapterReader } from './game/chapterReader';
import { createFieldAudio } from './game/fieldAudio';
import { riverCards } from './data/riverContent';
import {profile,type Kit} from './game/explorerKit';
import {openExplorerKit} from './game/explorerKitUI';
import {createGardenDuel} from './game/gardenDuelUI';
import {createPatrolUI} from './game/patrolUI';
import { createFieldUI } from './game/fieldUI';
import { initialFieldNotes } from './game/fieldNotes';
import { classAllows, classAssistance, classLaunch, classPrimary, classSelectedAttempt, resetClassAttempt, type ClassConfig, type ClassRun, type ClassTarget } from './game/classroom';
import { createClassroom, linkLANClassroom, listClassrooms, loadActiveClassroom, openClassroom, saveClassroom, submitAssessment, type Classroom, type AssessmentOwner } from './game/classroomStorage';
import { classElapsed, createClassroomUI } from './game/classroomUI';
import { createAssessmentUI } from './game/assessmentUI';
import { createLANUI } from './game/lanUI';
import { healthIds, type HealthId } from './data/healthContent';
import { bodyControlIds, type BodyControlId } from './data/bodyControlContent';
import { spacePowerPlace } from './data/spaceSideLessons';
import { geoLessonStations } from './data/coastGeoLessons';
import { atGeoMuster } from './data/geoparkRegion';
import { trainingCartPlace } from './data/trailLessons';
import { isSideLesson, sideGardenPlaces, sideLessonGroups, sideLessonIds, sideLessons, type SideLessonId } from './data/sideLessons';
import { initialSideLessons, sideLessonRecords, sideLessonSteps, sideLessonTransition, type SideLessonEvent } from './game/sideLessonMission';
import { createSideLessonUI } from './game/sideLessonUI';
import { restorationIds, restorationIndicators, restorationTitle } from './data/restorationContent';
import { auditCount, initialRestoration, restorationSteps, restorationTransition } from './game/restorationMission';
import { createRestorationUI } from './game/restorationUI';
import { environmentIds, environmentScenarios } from './data/environmentScenarios';
import { initialEnvironment, environmentTransition } from './game/environmentSimulation';
import { createEnvironmentUI } from './game/environmentSimulationUI';
import { seedsTitle } from './data/seedsContent';
import { initialSeeds, seedMissionSteps, seedsTransition } from './game/seedsMission';
import { createSeedsUI } from './game/seedsUI';
import { corrosionTitle } from './data/corrosionContent';
import { initialCorrosion, corrosionCount, corrosionSteps, corrosionTransition } from './game/corrosionMission';
import { createCorrosionUI } from './game/corrosionUI';
import { bodyControlTitle } from './data/bodyControlContent';
import { initialBodyControl, bodyControlSteps, bodyControlTransition } from './game/bodyControlMission';
import { createBodyControlUI } from './game/bodyControlUI';
import { particleIds, separationTitle } from './data/separationContent';
import { initialSeparation, separationCount, separationSteps, separationTransition } from './game/separationMission';
import { createSeparationUI } from './game/separationUI';
import { lighthouseTitle } from './data/lighthouseContent';
import { initialLighthouse, lighthouseEvidenceCount, lighthouseSteps, lighthouseTransition } from './game/lighthouseMission';
import { createLighthouseUI } from './game/lighthouseUI';
import { liftTitle } from './data/liftContent';
import { liftMissionSteps, liftTransition, initialLift } from './game/liftMission';
import { createLiftUI } from './game/liftUI';
import { healthTitle } from './data/healthContent';
import { healthCount, healthSteps, healthTransition, initialHealth } from './game/healthMission';
import { createHealthUI } from './game/healthUI';
import { cellTitle, isCellLabPlace } from './data/cellLab';
import { cellSteps, cellTransition, initialCell } from './game/cellMission';
import { createCellUI } from './game/cellUI';
import { forestFoodTitle, isForestFoodPlace } from './data/forestFood';
import { forestFoodSteps, forestFoodTransition, initialForestFood } from './game/forestFoodMission';
import { createForestFoodUI } from './game/forestFoodUI';
import { albumTitle, isAlbumId } from './data/albumContent';
import { albumSteps, albumTransition, initialAlbum } from './game/albumMission';
import { createAlbumUI } from './game/albumUI';
import { rimbaMapSvg } from './game/rimbaMap';
import { rimbaZones } from './data/rimbaTrails';
import { cargoSteps, cargoTransition, initialCargo, type CargoEvent } from './game/cargoMission';
import { createCargoUI, cargoMapPaths } from './game/cargoUI';
import { cargoBay, isCargoPlace } from './data/cargoRegion';
import { isGreenhousePlace } from './data/greenhouseRegion';
import { greenhouseTransition, heatCheckpoint, heatSteps, initialGreenhouse, type HeatEvent } from './game/greenhouseMission';
import { GreenhouseSession } from './game/greenhouseSession';
import { createGreenhouseUI } from './game/greenhouseUI';
import './coin.css';
import {createWalletUI} from './game/walletUI';
import {ProfileReplacementRequired,CosmeticPurchaseError,type Economy} from './game/coinEconomy';
import {createDivingUI} from './game/divingUI';
import {divePoints,type DivePointId} from './data/diving';
import {createSpaceExpeditionUI} from './game/spaceExpeditionUI';
import {evaPoints,type EvaPointId} from './data/spaceExpedition';
import {defaultAppearance,validateOwnedAppearance,type Appearance} from './game/appearance';
import {insideShop} from './data/shopRegion';
import {createCosmeticShopUI} from './game/cosmeticShopUI';
import {createWardrobeUI} from './game/wardrobeUI';
import {initialMarket,marketTransition,marketSteps,marketCheckpoint,marketPlaceFor,settleMarket,type MarketEvent} from './game/marketMission';
import {createMarketUI,marketInventory} from './game/marketUI';
import {marketCards} from './data/marketContent';
import {marketNear,marketPlaces} from './data/marketRegion';
import {initialSpace,spaceTransition,spaceSteps,spaceCheckpoint,settleSpace,type SpaceEvent} from './game/spaceMission';
import {createSpaceUI} from './game/spaceUI';
import {spaceCards} from './data/spaceContent';
import {initialGeo,geoTransition,geoSteps,settleGeo,type GeoEvent} from './game/geoparkMission';
import {createGeoUI} from './game/geoparkUI';
import {geoCards} from './data/geoparkContent';
import {initialPontoon,pontoonTransition,pontoonSteps,settlePontoon,type PontoonEvent} from './game/pontoonMission';
import {createPontoonUI} from './game/pontoonUI';
import {pontoonPlaces} from './data/pontoonRegion';
import {pontoonCards} from './data/pontoonContent';
import {m16ChapterStatus} from './game/m16Chapter';
import {initialSolid,solidTransition,solidSteps,settleSolid,type SolidEvent} from './game/solidMission';
import {createSolidUI} from './game/solidUI';
import {solidPlaces} from './data/solidRegion';
import {solidCards} from './data/solidContent';
import {initialHydraulic,hydraulicTransition,hydraulicSteps,settleHydraulic,type HydraulicEvent} from './game/hydraulicMission';
import {createHydraulicUI} from './game/hydraulicUI';
import {hydraulicPlaces} from './data/hydraulicRegion';
import {hydraulicCards} from './data/hydraulicContent';
import {initialPressure,pressureTransition,pressureSteps,settlePressure,type PressureEvent} from './game/pressureMission';
import {createPressureUI} from './game/pressureUI';
import {pressurePlaces} from './data/pressureRegion';
import {pressureCards} from './data/pressureContent';
import {initialCoastal,coastalTransition,coastalSteps,type CoastalEvent} from './game/coastalMission';
import {createCoastalUI} from './game/coastalUI';
import {coastalCards} from './data/coastalContent';
import {initialEnergy,energyTransition,energySteps,settleEnergy,type EnergyEvent} from './game/energyMission';
import {createEnergyUI} from './game/energyUI';
import {energyPlaces} from './data/energyRegion';
import {energyCards} from './data/energyContent';
import {m17ChapterStatus} from './game/m17Chapter';
import {initialElectromagnet,electromagnetTransition,electromagnetSteps,settleElectromagnet,type MagnetEvent} from './game/electromagnetMission';
import {createElectromagnetUI,magnetJournal} from './game/electromagnetUI';
import {magnetCards,magnetNote} from './data/electromagnetContent';
import {electromagnetPlaces} from './data/electromagnetRegion';
import {evaluateCircuit} from './game/circuitModel';
import {initialWorkshop,workshopTransition,workshopSteps,type WorkshopEvent} from './game/workshopMission';
import {createWorkshopUI} from './game/workshopUI';
import {initialBuoyancy,buoyancyTransition,buoyancySteps,type BuoyancyEvent} from './game/buoyancyMission';
import {createBuoyancyUI} from './game/buoyancyUI';
import {poolEntry,poolMarker,poolExit} from './data/poolRegion';
import { initialIrrigation,irrigationTransition,irrigationSteps,type IrrigationEvent } from './game/irrigationMission';
import { createIrrigationUI } from './game/irrigationUI';
import { docks,type DockId } from './data/boatRegion';
import { initialRiver, riverTransition, riverSteps, nextFish, siteRecords, type RiverEvent } from './game/riverMission';
import { createRiverUI } from './game/riverUI';
import { fishingPositions } from './data/riverRegion';
import './style.css';
import { initialRimba, rimbaTransition, rimbaSteps, litres, type RimbaEvent } from './game/rimbaMission';
import { createRimbaUI, rimbaInventory } from './game/rimbaUI';
import { RimbaSession } from './game/rimbaSession';
import { cards, conclusions, type PlaceId } from './data/content';
import { initialProgress, resetProgress, transition, steps, type MissionEvent } from './game/mission';
import {loadGame,saveGame,SaveConflict} from './game/storage';
import { World, type InputMode } from './engine/world';
import { bindInput } from './engine/input';
import {bindClimate,climatePanel} from './climatePanel';
import { loadPreferences, savePreferences } from './game/preferences';
import type { InteractionPose } from './engine/characterAnimator';
import {stepCamera,zoomLabels,type CameraDistance} from './engine/cameraController';
import type {ResolutionMode} from './engine/screenResolution';
import './game/cameraControls.css';
import './game/welcome.css';
import { regions, regionOf } from './data/regions';
import { initialGarden, gardenTransition, gardenSteps, type GardenEvent } from './game/gardenMission';
import { BACKUP_VERSION, importBackup, makeBackup, type TravelState, type RegionId, type MissionId } from './game/gameState';
import { createGardenUI, gardenInventory } from './game/gardenUI';

const icons: Record<string, string> = {
  flask: '<path d="M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5Z"/>',
  book: '<path d="M12 5C8 2 3 4 3 4v15s5-2 9 1c4-3 9-1 9-1V4s-5-2-9 1Zm0 0v15"/>',
  bag: '<rect x="5" y="7" width="14" height="14" rx="3"/><path d="M9 7V5a3 3 0 0 1 6 0v2M8 14h8v4H8Z"/>',
  map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16"/>',
  gear: '<path d="m9 3-1 3-3 1 1 3-2 2 2 2-1 3 3 1 1 3h6l1-3 3-1-1-3 2-2-2-2 1-3-3-1-1-3Z"/><circle cx="12" cy="12" r="3"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  reset: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
  leaf: '<path d="M20 3C7 1 1 10 6 16s15 1 14-13ZM5 21l10-12"/>',
};
const icon = (name: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] ?? icons.compass}</svg>`;
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <canvas id="world" aria-label="Dunia 3D Kota Sains. Gunakan WASD atau kontrol sentuh untuk berjalan."></canvas>
  <div class="vignette" aria-hidden="true"></div>
  <header class="topbar">
    <a class="brand" href="#" aria-label="Jelajah Sains, beranda">${icon('flask')}<span>jelajah<span class="brand-light">sains</span><small>PETUALANGAN · PENEMUAN</small></span></a>
    <div class="location"><span class="live-dot"></span><div>Kota Sains<small>W01 · KELAS VII</small></div></div>
    <div class="top-right"><button class="class-top-button" id="class-mode" type="button">Kelas</button><button id="coin-wallet" aria-label="Dompet koin" disabled><span class="coin-symbol" aria-hidden="true">◉</span><span id="coin-balance">—</span></button><button class="icon-button" id="settings" aria-label="Pengaturan">${icon('gear')}</button></div>
  </header>
  <main class="hud" hidden>
    <button type="button" id="phone-missions" aria-haspopup="dialog" aria-controls="panel" aria-expanded="false">${icon('book')} Misi</button>
    <aside class="mission-card compact">
      <div class="eyebrow"><span class="mission-tag">M01</span> MISI PENYELIDIKAN <button id="toggle-mission" aria-label="Buka rincian misi" aria-expanded="false">+</button></div>
      <label class="mission-picker">Misi aktif<select id="active-mission"><option value="M20">M20 · ${restorationTitle}</option><option value="M19">M19 · ${seedsTitle}</option><option value="M18">M18 · ${corrosionTitle}</option><option value="M15">M15 · ${bodyControlTitle}</option><option value="M12">M12 · ${separationTitle}</option><option value="M11">M11 · ${lighthouseTitle}</option><option value="M10">M10 · ${liftTitle}</option><option value="M09">M09 · ${healthTitle}</option><option value="M08">M08 · ${cellTitle}</option><option value="M06">M06 · ${forestFoodTitle}</option><option value="M05">M05 · ${albumTitle}</option><option value="M04">M04 · Kiriman ke Dermaga</option><option value="M03">M03 · Rumah Semai Terlalu Panas</option><option value="M02">M02 · Persediaan Es Pasar</option><option value="M07">M07 · Catatan dari Observatorium</option><option value="M13">M13 · Pesan dari Geopark</option><option value="M01">M01 · Detektif Air Kota</option><option value="M14">M14 · Kebun Percobaan</option><option value="W03-LOG01">W03 · Bantu Pos Rimba</option><option value="S13">S13 · Catatan Ikan Dua Titik</option><option value="S14">S14 · Terapung atau Tenggelam?</option><option value="S15">S15 · Misteri Saluran Irigasi</option><option value="M17-E1">M17-E1 · Nyalakan Lampu Pos Riset</option><option value="M17-E2">M17-E2 · Derek Elektromagnet</option><option value="M16-E4">M16-E4 · Ponton Pengangkut Peralatan</option><option value="M16-E3">M16-E3 · Pijakan Aman Pos Rimba</option><option value="M16-E2">M16-E2 · Lift Hidraulik Pos Riset</option><option value="M16-E1">M16-E1 · Ekspedisi Tekanan Bawah Air</option><option value="S16">S16 · Jaring Kehidupan Pesisir</option><option value="M17-E3">M17-E3 · Energi untuk Pos Riset</option>${sideLessonGroups.map(group => `<optgroup label="${group.label}">${group.ids.map(id => `<option value="${id}">${id} · ${sideLessons[id].title}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <button id="mission-center" class="field-enter" type="button">Pusat Misi</button>
      <button id="field-enter" class="field-enter" type="button">${icon('compass')} Jelajah bebas</button>
      <h1 id="mission-name">Detektif Air Kota</h1><p class="mission-intro">Ada cerita di balik air yang keruh.<br>Temukan jawabannya lewat bukti.</p>
      <div class="progress-track"><span id="progress-fill"></span></div>
      <div class="progress-caption"><span id="progress-text">0 dari 6 langkah</span><span>+100 XP</span></div>
      <p id="garden-status" hidden></p><p id="class-help-note" hidden>Sebutkan bukti dan jelaskan alasanmu sebelum menyimpulkan.</p><ol id="mission-steps"></ol>
      <button class="mission-details" id="mission-details">Lihat semua langkah ${icon('arrow')}</button>
      <button class="mission-details" id="mission-evaluation" type="button" hidden>Evaluasi akhir ${icon('arrow')}</button>
      <div class="mission-note">${icon('leaf')} Amati. Bandingkan. Temukan.</div>
    </aside>
    <div id="zoom-controls" role="group" aria-label="Zoom kamera">
      <button type="button" id="zoom-out" aria-label="Perkecil tampilan">−</button>
      <button type="button" id="zoom-normal" aria-label="Kembali ke zoom normal"><span id="zoom-value" aria-live="polite">1×</span></button>
      <button type="button" id="zoom-in" aria-label="Perbesar tampilan">+</button>
    </div>
    <button id="field-atlas" class="field-atlas-hud" type="button">${icon('compass')} Atlas penjelajah</button>
    <div id="class-status" class="class-status" hidden></div>
    <div class="world-note"><span class="north">N</span>${icon('compass')}<span>ALUN-ALUN KOTA</span></div>
    <button class="minimap" id="mini-map" aria-label="Buka peta Kota Sains"><svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" rx="12" fill="#dce4cb"/><path d="M121 0v120" stroke="#80b5bd" stroke-width="20"/><path d="M65 0v120M0 65h115" stroke="#f9f0d7" stroke-width="14"/><path d="M12 13h34v25H12Zm0 67h24v22H12Zm62-69h20v20H74Z" fill="#b5c5af"/><circle cx="65" cy="68" r="6" fill="#225e50" stroke="#fff" stroke-width="3"/><circle cx="106" cy="46" r="4" fill="#d6a558"/><circle cx="106" cy="96" r="4" fill="#589caf"/></svg><span>${icon('map')} Peta wilayah <kbd>M</kbd></span></button>
    <div class="bottom-left"><div class="save-status" id="save-status" role="status">● Progres lokal</div><div class="keyboard-hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> bergerak <span>·</span> Shift berlari</div></div>
    <button id="run-toggle" class="run-toggle" aria-pressed="false" aria-label="Mode Jalan; ketuk untuk Lari"><span>Jalan</span><small>Ketuk untuk Lari</small></button>
    <div class="joystick" id="joystick" aria-label="Analog gerak sentuh"><span class="stick-ring"></span><span class="stick-knob">${icon('compass')}</span></div>
    <nav class="dock" aria-label="Peralatan penjelajah">
      <button id="journal">${icon('book')}<span>Jurnal</span><kbd>J</kbd></button>
      <button id="inventory">${icon('bag')}<span>Tas</span><kbd>I</kbd></button>
      <button id="map">${icon('map')}<span>Peta</span><kbd>M</kbd></button>
      <span class="dock-separator"></span><button id="camera-reset">${icon('reset')}<span>Kamera</span><kbd>R</kbd></button>
    </nav>
    <section id="cargo-hud" aria-label="Kendali kendaraan kargo" hidden>
      <p id="cargo-telemetry"></p><p id="cargo-force"></p>
      <div class="cargo-actions"><button id="cargo-guide" class="secondary">Pandu</button>
        <button id="cargo-brake" class="danger">Rem</button><button id="cargo-park" class="secondary">Parkir</button>
        <button id="cargo-exit" class="secondary">Turun</button></div>
    </section>
    <div class="action-area"><span id="near-name">Dekati warga atau penanda</span><button id="interact" disabled>${icon('arrow')}<span>Jelajahi</span><kbd>E</kbd></button></div>
    <div class="ifp-camera"><button id="rotate-left" aria-label="Putar kamera kiri">↶</button><button id="rotate-right" aria-label="Putar kamera kanan">↷</button><button id="stop-walk">Berhenti</button></div>
  </main>
  <section class="welcome" aria-labelledby="welcome-title">
    <div class="welcome-card"><div class="welcome-copy"><div class="eyebrow"><span class="live-dot"></span> SELAMAT DATANG, PENJELAJAH</div>
      <h1 id="welcome-title">Rasa ingin tahu. <br>Awal sebuah <br><em>penemuan.</em></h1>
      <p>Jelajahi Kota Sains, Kebun Kehidupan, Pos Rimba, Sungai dan Danau, Pesisir, Bengkel dan Energi, Geopark, serta simulasi Antariksa untuk memahami dunia. Siap mencari bukti pertamamu?</p>
      <div class="welcome-mission"><span class="mission-tag">M01</span><div><strong>Detektif Air Kota</strong><small>Metode ilmiah · Dua sampel · Satu penyelidikan</small></div></div>
      </div><div class="welcome-actions">
      <label class="mode-label" for="input-mode">Saya bermain dengan</label>
      <select id="input-mode"><option value="laptop">Laptop · keyboard & mouse</option><option value="hp">HP · analog & sentuh</option><option value="ifp">IFP · satu sentuhan & tombol besar</option></select>
      <button class="primary start-button" id="start">Mulai menjelajah ${icon('arrow')}</button>
      <div class="adventure-picks">
      <button id="welcome-wild" class="wild-entry" type="button"><small>2.0</small> Rimba Liar <span>Jelajah 3D ›</span></button>
      <button id="welcome-cave" class="wild-entry" type="button"><small>2.0</small> Gua Kristal <span>Dungeon ›</span></button>
      <button id="welcome-boss" class="wild-entry" type="button">Bos Wilayah <span>3 bos ›</span></button></div>
      <button type="button" class="secondary" id="welcome-missions">Pusat Misi</button>
      <button type="button" class="secondary" id="welcome-class">Mode Kelas</button>
      <label class="check-label"><input type="checkbox" id="fullscreen"> Gunakan layar penuh</label>
      <small class="welcome-footnote">Tanpa akun · Progres tersimpan di perangkat ini</small></div>
    </div>
    <div class="welcome-world-label"><span class="live-dot"></span> W01 / KOTA SAINS <span>Lingkungan belajar 3D</span></div>
  </section>
  <dialog id="panel" aria-labelledby="panel-title"><div class="dialog-header"><div><span class="eyebrow" id="panel-kicker">JELAJAH SAINS</span><h2 id="panel-title"></h2></div><button class="icon-button" id="close-panel" aria-label="Tutup panel">${icon('close')}</button></div><div id="panel-content"></div></dialog>
  <div id="travel-transition" role="status" hidden></div>
  <div id="toast" role="status" aria-live="polite" hidden></div>
`;

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
let progress = initialProgress();
let garden = initialGarden();
let greenhouse = initialGreenhouse();
let cargo = initialCargo();
let album = initialAlbum();
let forestFood = initialForestFood();
let cells = initialCell();
let health = initialHealth();
let lift = initialLift();
let lighthouse = initialLighthouse();
let separation = initialSeparation();
let bodyControl = initialBodyControl();
let corrosion = initialCorrosion();
let seeds = initialSeeds();
let expedition = initialExpedition();
let canopyTrail: {mode:StoryMode; route:Route; place:PlaceId} | undefined;
let disposeArena: (() => void) | undefined;
let fieldNotes=initialFieldNotes();
let fieldMode=false;
let environment = initialEnvironment();
let restoration = initialRestoration();
let sideProgress = initialSideLessons();
const heatSession = new GreenhouseSession();
let rimba = initialRimba();
let river = initialRiver();
let buoyancy=initialBuoyancy();
let irrigation=initialIrrigation();
let workshop=initialWorkshop();
let electromagnet=initialElectromagnet();
let energy=initialEnergy();
let coastal=initialCoastal();
let pressure=initialPressure();
let hydraulic=initialHydraulic();
let solid=initialSolid();
let pontoon=initialPontoon();
let geopark=initialGeo();
let space=initialSpace();
let market=initialMarket();let marketCarryMm=0;
const totalXp=()=>[progress,garden,rimba,river,buoyancy,irrigation,workshop,electromagnet,energy,coastal,pressure,hydraulic,solid,pontoon,geopark,space,market,greenhouse,cargo,album,forestFood,cells,health,lift,lighthouse,separation,bodyControl,corrosion,seeds,restoration,...Object.values(sideProgress)].reduce((sum,p)=>sum+p.reward,0);
const pressureChapterLabel=()=>m16ChapterStatus(pressure,hydraulic,solid,pontoon);
const chapterLabel=()=>m17ChapterStatus(workshop,electromagnet,energy);
let travel: TravelState = { region: 'town', activeMission: 'M01' };
let travelling = false;
let started = false;
let world: World | null = null;
let clearInput = () => {};
let toastTimer = 0;
let saveChain = Promise.resolve();
let saveGeneration = 0;
let storageBlocked = false;
let classroom: Classroom | null = null;
let classRun: ClassRun | null = null;
let classBusy = false;
let classTick = performance.now();
let classSavedTime = 0;
let adventureMode: InputMode | null = null;
const classPaused = () => classRun?.paused === true;
const classCanUse = (mission: MissionId) => !classroom || classAllows(classroom.config,mission);
function allowMission(mission: MissionId) {
  if (classCanUse(mission)) return true;
  toast('Pilih misi yang tersedia untuk sesi kelas ini.');
  return false;
}
let economy:Economy|null=null,saveRevision=0,importBusy=false;
let appearance:Appearance=defaultAppearance(new URLSearchParams(location.search).get('avatar')==='siswi'?'student-girl':'student-boy');
const fieldAudio=createFieldAudio();
const phoneScreen=matchMedia('(pointer: coarse) and (max-width: 700px), (pointer: coarse) and (max-height: 500px)').matches;
const preferences = loadPreferences(matchMedia('(prefers-reduced-motion: reduce)').matches,phoneScreen);
const panel = $<HTMLDialogElement>('panel');
bindInstrumentGallery(panel,()=>world);
const modeSelect = $<HTMLSelectElement>('input-mode');
modeSelect.value = matchMedia('(pointer: coarse)').matches ? 'hp' : 'laptop';

function toast(message: string) {
  $('toast').textContent = message; $('toast').hidden = false;
  clearTimeout(toastTimer); toastTimer = window.setTimeout(() => { $('toast').hidden = true; }, 6500);
}
function saveLabel(text: string, failed = false) {
  $('save-status').textContent = text; $('save-status').classList.toggle('failed', failed);
}
function currentGame() {return {...sideProgress,economy,saveRevision,appearance,expedition,fieldNotes,environment,M01:progress,M14:garden,Rimba:rimba,S13:river,S14:buoyancy,S15:irrigation,M17E1:workshop,M17E2:electromagnet,M17E3:energy,S16:coastal,M16E1:pressure,M16E2:hydraulic,M16E3:solid,M16E4:pontoon,M13:geopark,M07:space,M02:market,M03:greenhouse,M04:cargo,M05:album,M06:forestFood,M08:cells,M09:health,M10:lift,M11:lighthouse,M12:separation,M15:bodyControl,M18:corrosion,M19:seeds,M20:restoration,world:travel};}
function applyRuntimeGame(g: ReturnType<typeof currentGame> | ReturnType<typeof importBackup>['game'], fallback = appearance) {
    canopyTrail=undefined;appearance=g.appearance??fallback;world?.setPlayerAppearance(appearance);progress=g.M01;garden=g.M14;travel=g.world;rimba=g.Rimba;river=g.S13;buoyancy=g.S14;irrigation=g.S15;workshop=g.M17E1;electromagnet=g.M17E2;energy=g.M17E3;coastal=g.S16;pressure=g.M16E1;hydraulic=g.M16E2;solid=g.M16E3;pontoon=g.M16E4;geopark=g.M13;space=g.M07;marketCarryMm=0;market=g.M02;greenhouse=g.M03;cargo=g.M04;album=g.M05;forestFood=g.M06;cells=g.M08;health=g.M09;lift=g.M10;lighthouse=g.M11;separation=g.M12;bodyControl=g.M15;corrosion=g.M18;seeds=g.M19;environment=g.environment;fieldNotes=g.fieldNotes;expedition=g.expedition;restoration=g.M20;sideProgress=sideLessonRecords(g);
}
function settleGameForLoad(g: ReturnType<typeof importBackup>['game']) {
  const settled = { M02:settleMarket(g.M02), M07:settleSpace(g.M07), M13:settleGeo(g.M13),
    M16E1:settlePressure(g.M16E1), M16E2:settleHydraulic(g.M16E2), M16E3:settleSolid(g.M16E3),
    M16E4:settlePontoon(g.M16E4), M17E2:settleElectromagnet(g.M17E2), M17E3:settleEnergy(g.M17E3),
    Rimba:rimbaTransition(g.Rimba,{type:'settle',reason:'reload'}).progress };
  return Object.entries(settled).some(([key,value])=>g[key as keyof typeof settled]!==value) ? {...g,...settled} : g;
}
function storageError(error:unknown,canRetry=true){
 storageBlocked=true;if(panel.open)closePanel();document.body.dataset.saveState='failed';document.querySelectorAll('.success-banner').forEach(e=>e.textContent='Penyelesaian belum tersimpan. Hadiah belum diberikan; coba simpan lagi.');saveLabel('⚠ Belum tersimpan · dompet tidak berubah',true);
 let alert=document.getElementById('storage-alert');if(!alert){alert=document.createElement('aside');alert.id='storage-alert';alert.setAttribute('role','alert');document.body.append(alert);}
 const text=document.createElement('p');text.textContent=error instanceof SaveConflict?error.message:'Penyimpanan gagal. Progres terbaru dan hadiah belum tersimpan; saldo tetap sesuai transaksi terakhir. Coba simpan kembali atau ekspor bukti melalui Pengaturan.';
 const reload=document.createElement('button');reload.textContent='Muat ulang data tersimpan';reload.onclick=()=>location.reload();alert.replaceChildren(text,reload);
 if(canRetry&&!(error instanceof SaveConflict)){const retry=document.createElement('button');retry.id='retry-save';retry.textContent='Coba simpan lagi';retry.onclick=()=>{storageBlocked=false;alert!.remove();persist();void saveChain.then(()=>{if(!storageBlocked&&world){clearInput();world.paused=panel.open||!started||classPaused()||classBusy;world.setEnvironment(environment);world.setFieldDisplay(fieldNotes);}});};alert.append(retry);}
 clearInput();if(world)world.paused=true;
}
function persist() {
 if(importBusy)return;
 if(storageBlocked){saveLabel('⚠ Simpan nonaktif · dompet tidak berubah',true);return;}
 const snapshot=structuredClone(currentGame());snapshot.M01.savedAt=new Date().toISOString();
 const classId=classroom?.id, run=classRun ? structuredClone(classRun) : null;
 const generation=++saveGeneration;document.body.dataset.saveState='pending';saveLabel('◌ Menyimpan progres…');
 saveChain=saveChain.then(async()=>{
  if(storageBlocked)return;
  try{
   if (classId && classroom?.id === classId && run) {
    const result = await saveClassroom(classroom, snapshot, run);
    classroom = result.session;
    classSavedTime = run.elapsedMs;
    economy = result.session.economy;
    walletUI.commit(economy,result.grants);
   } else if (!classId && !classroom) {
    const result=await saveGame({...snapshot,economy,saveRevision});
    economy=result.economy;saveRevision=result.saveRevision;walletUI.commit(economy,result.coinGrants);
   } else throw new SaveConflict();
   if(generation===saveGeneration){document.body.dataset.saveState='committed';progress.savedAt=snapshot.M01.savedAt;saveLabel(`● Tersimpan ${new Date(snapshot.M01.savedAt!).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}`);}
  }catch(error){storageError(error);}
 });
}
// Mission success/reward messages wait for the associated durable transaction.
function missionToast(message:string){void saveChain.then(()=>{if(!storageBlocked)toast(message);});}
function dispatch(event: MissionEvent) {
  const result = transition(progress, event);
  const changed = result.progress !== progress;
  progress = result.progress;
  if (changed) persist();
  updateMission(); world?.setTrial(progress.trial === 35); missionToast(result.message);
  return result.ok;
}
function gateTo(target:RegionId):PlaceId {if(travel.region==='space')return 'spaceReturn';if(travel.region==='town'&&target==='space')return 'observatory';if(travel.region==='geopark')return 'geoReturn';if(travel.region==='workshop'&&target==='geopark')return 'geoTerminal';if(travel.region==='coast')return 'coastReturn';if(travel.region==='river'&&target==='coast')return 'riverCoastDock';return travel.region==='town'?(target==='workshop'||target==='geopark'?'workshopGate':target==='rimba'?'rimbaGate':target==='river'||target==='coast'?'riverGate':'gardenGate'):regions[travel.region].gate;}
function sideRouteActive() {
  return travel.activeMission === 'S21' && sideProgress.S21.accepted && !sideProgress.S21.completed;
}
let nextMissionPlace: PlaceId | undefined;
function updateMission() {
  if (world?.setGeoparkSideExercise(sideRouteActive()) && world.region === 'geopark') updateRegionUI();
  const activeSide = isSideLesson(travel.activeMission) ? sideProgress[travel.activeMission] : null;
  const side = activeSide && sideLessons[activeSide.mission];
  const isRestoration = travel.activeMission === 'M20';
  const isSeeds = travel.activeMission === 'M19';
  const isCorrosion = travel.activeMission === 'M18';
  const isBodyControl = travel.activeMission === 'M15';
  const isSeparation = travel.activeMission === 'M12';
  const isLighthouse = travel.activeMission === 'M11';
  const isLift = travel.activeMission === 'M10';
  const isHealth = travel.activeMission === 'M09';
  const isCell = travel.activeMission === 'M08';
  const isForestFood = travel.activeMission === 'M06';
  const isAlbum = travel.activeMission === 'M05';
  const isCargo=travel.activeMission==='M04';
  const isHeat=travel.activeMission==='M03';
  const isMarket=travel.activeMission==='M02';const isSpace=travel.activeMission==='M07';
  const isGeo=travel.activeMission==='M13';
  const isGarden = travel.activeMission === 'M14',isRimba=travel.activeMission==='W03-LOG01',isRiver=travel.activeMission==='S13',isIrrigation=travel.activeMission==='S15',isBuoyancy=travel.activeMission==='S14',isWorkshop=travel.activeMission==='M17-E1',isMagnet=travel.activeMission==='M17-E2',isEnergy=travel.activeMission==='M17-E3',isCoast=travel.activeMission==='S16',isPressure=travel.activeMission==='M16-E1',isHydraulic=travel.activeMission==='M16-E2',isSolid=travel.activeMission==='M16-E3',isPontoon=travel.activeMission==='M16-E4';
  const missionSteps = activeSide ? sideLessonSteps(activeSide) : isRestoration ? restorationSteps(restoration) : isSeeds ? seedMissionSteps(seeds) : isCorrosion ? corrosionSteps(corrosion) : isBodyControl ? bodyControlSteps(bodyControl) : isSeparation ? separationSteps(separation) : isLighthouse ? lighthouseSteps(lighthouse) : isLift ? liftMissionSteps(lift) : isHealth ? healthSteps(health) : isCell ? cellSteps(cells) : isForestFood ? forestFoodSteps(forestFood) : isAlbum ? albumSteps(album) : isCargo?cargoSteps(cargo):isHeat?heatSteps(greenhouse):isMarket?marketSteps(market):isSpace?spaceSteps(space):isGeo?geoSteps(geopark):isPontoon?pontoonSteps(pontoon):isSolid?solidSteps(solid):isHydraulic?hydraulicSteps(hydraulic):isPressure?pressureSteps(pressure):isCoast?coastalSteps(coastal):isEnergy?energySteps(energy):isMagnet?electromagnetSteps(electromagnet):isWorkshop?workshopSteps(workshop):isBuoyancy?buoyancySteps(buoyancy):isIrrigation?irrigationSteps(irrigation):isRiver?riverSteps(river):isRimba?rimbaSteps(rimba):isGarden ? gardenSteps(garden) : steps(progress);
  const healthEpisode = healthIds.find(id=>id===classroom?.config.target);
  const bodyEpisode = bodyControlIds.find(id=>id===classroom?.config.target);
  const list = isHealth && healthEpisode ? [missionSteps[1 + healthIds.indexOf(healthEpisode)]]
    : isBodyControl && bodyEpisode ? [missionSteps[0], missionSteps[1 + bodyControlIds.indexOf(bodyEpisode)]] : missionSteps;
  const title=side ? side.title : isRestoration ? restorationTitle : isSeeds ? seedsTitle : isCorrosion ? corrosionTitle : isBodyControl ? bodyControlTitle : isSeparation ? separationTitle : isLighthouse ? lighthouseTitle : isLift ? liftTitle : isHealth ? healthTitle : isCell ? cellTitle : isForestFood ? forestFoodTitle : isAlbum ? albumTitle : isCargo?'Kiriman ke Dermaga':isHeat?'Rumah Semai Terlalu Panas':isMarket?'Persediaan Es Pasar':isSpace?'Catatan dari Observatorium':isGeo?'Pesan dari Geopark':isPontoon?'Ponton Pengangkut Peralatan':isSolid?'Pijakan Aman Pos Rimba':isHydraulic?'Lift Hidraulik Pos Riset':isPressure?'Ekspedisi Tekanan Bawah Air':isCoast?'Jaring Kehidupan Pesisir':isEnergy?'Energi untuk Pos Riset':isMagnet?'Derek Elektromagnet':isWorkshop?'Nyalakan Lampu Pos Riset':isBuoyancy?'Terapung atau Tenggelam?':isIrrigation?'Misteri Saluran Irigasi':isRiver?'Catatan Ikan Dua Titik':isRimba?'Bantu Pos Rimba':isGarden?'Kebun Percobaan':'Detektif Air Kota';
  $('mission-name').textContent = title;
  const picker = $<HTMLSelectElement>('active-mission');
  for (const option of Array.from(picker.options)) option.disabled = option.hidden = !classCanUse(option.value as MissionId);
  document.querySelector('.mission-intro')!.innerHTML=side ? side.objective : isRestoration ? 'Audit tiga indikator. Pilih dua tindakan dan sajikan hasilnya.' : isSeeds ? 'Bandingkan peluang warna bunga dan peran ragi pada adonan.' : isCorrosion ? 'Amati tanda reaksi dan ukur laju korosi dua kupon besi.' : isBodyControl ? 'Telusuri sinyal saraf, struktur reproduksi, dan pengaturan suhu.' : isSeparation ? 'Kelompokkan partikel.<br>Pilih metode untuk dua tujuan pemisahan.' : isLighthouse ? 'Ukur ayunan dan bunyi.<br>Pantulkan cahaya ke penerima.' : isLift ? 'Angkat beban dengan dua alat.<br>Bandingkan gaya, jarak, dan usaha.' : isHealth ? 'Uji empat sistem tubuh.<br>Hubungkan organ dengan fungsinya.' : isCell ? 'Bandingkan dua preparat.<br>Hubungkan bagian sel dengan fungsinya.' : isForestFood ? 'Susun jaring makanan.<br>Bandingkan data satu perubahan populasi.' : isAlbum ? 'Amati dengan teropong.<br>Kelompokkan enam organisme dari cirinya.' : isCargo?'Ukur dua perjalanan.<br>Pilih rute lalu antar paket.':isHeat?'Periksa suhu rumah semai.<br>Bandingkan peneduh dan ventilasi.':isMarket?'Selidiki perubahan es dan wadah.<br>Antar satu paket berdasarkan data.':isSpace?'Amati gerak, cahaya dan fase.<br>Tiga checkpoint dalam simulasi.':isGeo?'Amati lapisan, bandingkan lempeng.<br>Pilih jalur sesuai kondisi latihan.':isPontoon?`Ukur gaya apung, uji, kirim.<br>Bab M16 · ${pressureChapterLabel()}.`:isSolid?`Bandingkan gaya, luas dan tekanan.<br>Bab M16 · ${pressureChapterLabel()}.`:isHydraulic?`Bandingkan gaya dan gerak.<br>Bab M16 · ${pressureChapterLabel()}.`:isPressure?`Kendalikan robot, ukur, bandingkan.<br>Bab M16 · ${pressureChapterLabel()}.`:isCoast?'Jelajahi, amati, susun hubungan.<br>Panah makanan menuju pemakan.':isEnergy?`Uji sumber, rencanakan, catat neraca.<br>Bab M17 · ${chapterLabel()}.`:isMagnet?`Amati bahan, bandingkan modul, angkut klip.<br>Bab M17 · ${chapterLabel()}.`:isWorkshop?`Telusuri lintasan, periksa, lalu uji.<br>Bab M17 · ${chapterLabel()}.`:isBuoyancy?'Prediksi, uji, lalu catat.<br>Bandingkan massa dan volume.':isIrrigation?'Periksa saluran sebelum bertindak.<br>Bandingkan data sebelum dan sesudah.':isRiver?'Amati ikan pada dua titik.<br>Bandingkan sampel dan batas buktinya.':isRimba?'Bantu persediaan pos aman.<br>Rencanakan pengiriman dengan data.':isGarden?'Dua kelompok tanaman, satu percobaan.<br>Catat pertumbuhan dan bandingkan.':'Ada cerita di balik air yang keruh.<br>Temukan jawabannya lewat bukti.';
  document.querySelector('.welcome-mission .mission-tag')!.textContent = isRimba?'W03':travel.activeMission;
  document.querySelector('.welcome-mission strong')!.textContent = title;
  document.querySelector('.welcome-mission small')!.textContent = side ? 'Latihan sampingan' : isRestoration ? 'Lintas wilayah · Proyek akhir' : isSeeds ? 'W02 · Pewarisan · Fermentasi' : isCorrosion ? 'W06 · Reaksi · Korosi · Laju' : isBodyControl ? 'W01 · Koordinasi · Reproduksi · Homeostasis' : isSeparation ? 'W06 · Partikel · Campuran' : isLighthouse ? 'W05 · Getaran · Bunyi · Cahaya' : isLift ? 'W06 · Pesawat sederhana · Usaha' : isHealth ? 'W01 · Sistem tubuh' : isCell ? 'W01 · Mikroskop · Sel' : isForestFood ? 'W03 · Ekologi · Restorasi' : isAlbum ? 'W03 · Pengamatan · Klasifikasi' : isCargo?'W04 · Gerak · Gaya':isHeat?'W02 · Suhu · Kalor':isMarket?'W01 · Es · Massa jenis · Kiriman':isSpace?'W08 · Rotasi · Revolusi · Fase':isGeo?'W07 · Lapisan · Lempeng · Jalur':isPontoon?'W04 · Gaya apung · Ponton':isSolid?'W03 · Maket · Tekanan padat':isHydraulic?'W06 · Hidraulik · Tekanan':isPressure?'W05 · ROV · Tekanan tambahan':isCoast?'W05 · Energi · Jaring makanan':isEnergy?'W06 · Daya dan energi · Episode 3':isMagnet?'W06 · Elektromagnet · Episode 2':isWorkshop?'W06 · Rangkaian virtual 3 V · Episode 1':isBuoyancy?'W04 · Kolam · Massa jenis':isIrrigation?'W04 · Perahu · Debit · Hambatan':isRiver?'W04 · Ciri ikan · Sampling':isRimba?'W03 · Kapasitas · Volume · Habitat':isGarden ? `Hari ${garden.day}/6 · Enam tanaman · Satu percobaan` : 'Metode ilmiah · Dua sampel · Satu penyelidikan';
  document.querySelector('.mission-card .mission-tag')!.textContent = isRimba?'W03':travel.activeMission;
  $<HTMLSelectElement>('active-mission').value = travel.activeMission;
  $('garden-status').hidden = !side&&!isRestoration&&!isSeeds&&!isCorrosion&&!isBodyControl&&!isSeparation&&!isLighthouse&&!isLift&&!isHealth&&!isCell&&!isForestFood&&!isAlbum&&!isCargo&&!isHeat&&!isGarden&&!isRimba&&!isRiver&&!isIrrigation&&!isBuoyancy&&!isWorkshop&&!isMagnet&&!isEnergy&&!isCoast&&!isPressure&&!isHydraulic&&!isSolid&&!isPontoon&&!isGeo&&!isSpace&&!isMarket;
  $('garden-status').textContent = activeSide && side ? `${activeSide.answers.length}/${side.tasks.length} bukti · ${activeSide.reward} XP` : isRestoration ? `${auditCount(restoration)}/3 audit · M20 ${restoration.reward} XP` : isSeeds ? `${Number(seeds.seed.done) + Number(seeds.ferment.done)}/2 bukti · M19 ${seeds.reward} XP` : isCorrosion ? `${corrosionCount(corrosion)}/3 perbandingan · M18 ${corrosion.reward} XP` : isBodyControl ? `${bodyControl.explained.length}/3 episode · M15 ${bodyControl.reward} XP` : isSeparation ? `${separation.classified.length}/${particleIds.length} model · ${separationCount(separation)}/2 hasil · M12 ${separation.reward} XP` : isLighthouse ? `${lighthouseEvidenceCount(lighthouse)}/4 pengukuran · M11 ${lighthouse.reward} XP` : isLift ? `${Object.keys(lift.records).length}/2 rancangan · M10 ${lift.reward} XP` : isHealth ? `${healthCount(health)}/4 episode · ${health.completed?'Bab tuntas':'M09'} · ${health.reward} XP` : isCell ? `${Object.keys(cells.observations).length}/2 preparat · ${cells.matched.length}/4 fungsi · M08 ${cells.reward} XP` : isForestFood ? `${forestFood.observations.length}/5 pengamatan · ${forestFood.links.length}/5 hubungan · M06 ${forestFood.reward} XP` : isAlbum ? `${album.completed ? 'Album diserahkan' : Object.keys(album.observations).length + '/6 pengamatan'} · M05 ${album.reward} XP · Total ${totalXp()} XP` : isCargo?`Uji ${cargo.records.length}/2 · M04 ${cargo.reward} XP · Total ${totalXp()} XP`:isHeat?`Checkpoint ${heatCheckpoint(greenhouse)}/3 · M03 ${greenhouse.reward} XP · Total ${totalXp()} XP`:isMarket?`Checkpoint ${marketCheckpoint(market)}/3 · M02 ${market.reward} XP · Total ${totalXp()} XP`:isSpace?`Checkpoint ${spaceCheckpoint(space)}/3 · M07 ${space.reward} XP · Total ${totalXp()} XP`:isGeo?`Lapisan ${geopark.layers.length?1:0}/1 · Model ${geopark.records.length}/3 · Tiba ${geopark.arrived?'ya':'belum'} · M13 ${geopark.reward} XP · Total ${totalXp()} XP`:isPontoon?`${pontoon.springRecords.length}/3 neraca · ${pontoon.pontoonRecords.length}/3 ponton · ${pontoon.delivered?'Diterima':'Belum diterima'} · M16 ${pressureChapterLabel()} · XP ${totalXp()}`:isSolid?`${solid.records.length}/3 uji · Tantangan ${solid.attempts.some(r=>r.success)?'berhasil':'belum berhasil'} · M16 ${pressureChapterLabel()} · XP ${totalXp()}`:isHydraulic?`${hydraulic.records.length}/3 uji · Tantangan ${hydraulic.attempts.some(r=>r.success)?'berhasil':'belum berhasil'} · M16 ${pressureChapterLabel()} · XP ${totalXp()}`:isPressure?`${pressure.records.length}/4 pengukuran · M16 ${pressureChapterLabel()} · XP ${totalXp()}`:isCoast?`${coastal.records.length}/5 kelompok · ${coastal.links.length}/5 hubungan · XP ${totalXp()}`:isEnergy?`${energy.records.length}/6 uji · ${energy.batteryMWh/1000}/8 Wh · Bab M17 ${chapterLabel()} · XP ${totalXp()}`:isMagnet?`${electromagnet.observations.length}/4 bahan · ${electromagnet.coilRecords.length}/3 modul · ${Object.values(electromagnet.crane.clips).filter(x=>x==='bin').length}/6 terkirim · M17 ${chapterLabel()}`:isWorkshop?`Lampu ${evaluateCircuit(workshop).lampOn?'menyala':'mati'} · M17 ${chapterLabel()} · XP ${totalXp()}`:isBuoyancy?`${buoyancy.records.length}/3 benda diuji · Latihan ${buoyancy.practice?'selesai':'belum selesai'}`:isIrrigation?`${irrigation.records.length}/6 pengukuran · ${irrigation.cleaned?'Sesudah':'Sebelum'} tindakan · XP ${totalXp()}`:isRiver?`A ${siteRecords(river,'A').length}/3 · B ${siteRecords(river,'B').length}/3 · XP ${totalXp()}`:isRimba?`Sumber ${litres(rimba.source)} · ${rimba.activeTool?(rimba.activeTool==='bucket'?'Ember ':'Gerobak ')+litres(rimba[rimba.activeTool]):'Alat di pos'} · XP ${totalXp()}`:`Hari ${garden.day}/6 · Penyiram ${garden.can}/1.000 mL · XP ${totalXp()}`;
  document.querySelector('.progress-caption > span:last-child')!.textContent=side||isPontoon||isSolid||isHydraulic||isPressure||isCoast||isEnergy||isMagnet||isWorkshop||isRiver||isIrrigation||isBuoyancy?'+50 XP':'+100 XP';
  const completed = isHealth && healthEpisode ? !!health.episodes[healthEpisode].explanation
    : isBodyControl && bodyEpisode ? bodyControl.explained.includes(bodyEpisode) : activeSide ? activeSide.completed : isRestoration ? restoration.completed : isSeeds ? seeds.completed : isCorrosion ? corrosion.completed : isBodyControl ? bodyControl.completed : isSeparation ? separation.completed : isLighthouse ? lighthouse.completed : isLift ? lift.completed : isHealth ? health.completed : isCell ? cells.completed : isForestFood ? forestFood.completed : isAlbum ? album.completed : isCargo?cargo.completed:isHeat?greenhouse.completed:isMarket?market.completed:isSpace?space.completed:isGeo?geopark.completed:isPontoon?pontoon.completed:isSolid?solid.completed:isHydraulic?hydraulic.completed:isPressure?pressure.completed:isCoast?coastal.completed:isEnergy?energy.completed:isMagnet?electromagnet.completed:isWorkshop?workshop.completed:isBuoyancy?buoyancy.completed:isIrrigation?irrigation.completed:isRiver?river.completed:isRimba?rimba.completed:isGarden ? garden.completed : progress.completed;
  nextMissionPlace = list.find(step => !step.done)?.place as PlaceId | undefined;
  const listForRegion = list.map(step => ({ ...step, place: regionOf(step.place as PlaceId) === travel.region ? step.place : gateTo(regionOf(step.place as PlaceId)) }));
  const effectiveList = listForRegion; const done = list.filter(s => s.done).length;
  $('progress-fill').style.width = `${done / list.length * 100}%`;
  $('progress-text').textContent = `${done} dari ${list.length} langkah${completed ? ' · Selesai!' : ''}`;
  $('mission-steps').innerHTML = effectiveList.map((s, i) => `<li class="${s.done ? 'done' : list.findIndex(t => !t.done) === i ? 'active' : ''}"><span class="step-number">${s.done ? '✓' : String(i + 1).padStart(2, '0')}</span><button data-guide="${s.place}"><strong>${s.title}</strong><small>${s.detail}</small></button></li>`).join('');
  $('mission-steps').querySelectorAll<HTMLButtonElement>('[data-guide]').forEach(b => { b.onclick = () => navigate(b.dataset.guide as PlaceId); });
  $('mission-evaluation').hidden = !assessmentUI.available();
}
const walletUI=createWalletUI({open:openPanel,started:()=>started});
const divingUI=createDivingUI({world:()=>world,started:()=>started,blocked:()=>panel.open||classPaused()||classBusy||wardrobeUI.isOpen()||shopUI.isOpen(),open:openPanel,close:closePanel,clear:()=>clearInput(),toast});
const expeditionUI=createSpaceExpeditionUI({world:()=>world,started:()=>started,blocked:()=>panel.open||classPaused()||classBusy||wardrobeUI.isOpen()||shopUI.isOpen(),open:openPanel,close:closePanel,clear:()=>clearInput(),town:()=>changeRegion('town'),toast});
function unmountArena() {
  disposeArena?.();
  disposeArena = undefined;
  if (world) {world.arenaOpen=false;world.staticMenu=false;}
  panel.classList.remove('arena-dialog');
}
function closePanel() { unmountArena(); world?.setSideAstronomy(null); lighthouseUI.stopAudio(); greenhouseUI.pause(); divingUI.pause(); marketUI.pause();spaceUI.pause();geoparkUI.pause();pontoonUI.pause();solidUI.pause();hydraulicUI.pause();pressureUI.cancel();coastalUI.cancel();energyUI.pause();electromagnetUI.pause();panel.close(); if (world) { world.paused = !started||storageBlocked||classPaused()||classBusy; world.endInteraction(); } }
function openPanel(title: string, html: string, kicker = 'CATATAN PENJELAJAH') {
  unmountArena();
  world?.setSideAstronomy(null);
  lighthouseUI.stopAudio();
  greenhouseUI.pause();divingUI.pause();flushMarketCarry();marketUI.pause();spaceUI.pause();geoparkUI.pause();pontoonUI.pause();solidUI.pause();hydraulicUI.pause();pressureUI.cancel();coastalUI.cancel();energyUI.pause();electromagnetUI.pause();buoyancyUI.cancel();irrigationUI.cancel();riverUI.cancel();rimbaSession.flush(); clearInput(); if (world) world.paused = true;
  if(world?.onPatrolFrame)world.staticMenu=true;
  panel.classList.toggle('character-interaction', started && world?.playerAnimator.pose !== 'none');
  panel.classList.toggle('npc-conversation',started && !!world?.inConversation);
  $('panel-title').textContent = title; $('panel-kicker').textContent = kicker;
  panel.classList.remove('mission-center-dialog');
  $('panel-content').innerHTML = html;
  panel.scrollTop = 0;
  if (!panel.open) panel.showModal();
  $('close-panel').focus();
}
function navigate(id: PlaceId, running?: boolean) {
  if (classPaused() || classBusy) return;
  if (!world || !started) { toast('Mulai menjelajah terlebih dahulu.'); return; }
  if(world.cargo.aboard){cargoUI.map();return;}
  if(world.dive.controlled){if(world.dive.active&&id in divePoints)divingUI.go(id as DivePointId);else toast('Kembali ke Dermaga dahulu untuk menjelajah darat.');return;}
  if(world.rov.active){pressureUI.map();return;}
  if(world.region==='space'&&!world.expedition.landControls){if(world.expedition.outside&&id in evaPoints)expeditionUI.go(id as EvaPointId);else toast('Gunakan kendali ekspedisi untuk berpindah mode.');return;}
  if(world.region==='space'&&world.expedition.phase==='preparation'&&!world.places.some(p=>p.id===id)){toast('Naik kendaraan dahulu untuk menuju stasiun observasi.');id='shuttleDoor';}
  if(regionOf(id) !== world.region) { toast(`Gunakan gerbang menuju ${regions[regionOf(id)].name} dahulu.`); id = gateTo(regionOf(id)); }
  if(world.region==='river'&&world.swimming&&id!=='poolRamp'&&id!=='poolBuoy'){toast('Keluar melalui ramp atau Kembali ke Tepian dahulu.');id='poolRamp';}
  if(id==='poolBuoy'&&!world.swimming&&!world.boat.aboard&&world.position.x<=15){closePanel();world.goTo(poolEntry,()=>world?.goTo(poolMarker,()=>interactAt('poolBuoy')));return;}
  if(world.boat.aboard){const d:DockId=world.region==='coast'?(id==='coastBoatObservation'||id==='coastFishPoint'?'irrigation':'research'):(world.places.find(p=>p.id===id)?.x??0)>15?'irrigation':'research';closePanel();if(running!==undefined)world.running=running;world.sailTo(d,()=>{toast('Tiba di tanda sandar. Pilih Sandar, lalu Turun.');});return;}
  if(world.region==='river'&&((id==='boatObservation'||id==='irrigationScreen'||id==='cleaningRack'||id==='P1'||id==='P2'||id==='P3')!== (world.position.x>15)) && !['lestari','boatStart','flowBook','irrigationNotes','fishBook','samplingNotes','fishingA','fishingB','fishTable','fishResults','cargoBook','cargoNotes','cargoDepot','cargoParcel','cargoUnload','riverTownGate','riverCoastDock'].includes(id)){id=world.position.x>15?'boatObservation':'boatStart';toast('Gunakan perahu untuk berpindah tepian.');}
  if(world.region==='river'&&world.position.x>15&&['lestari','boatStart','flowBook','irrigationNotes','fishBook','samplingNotes','fishingA','fishingB','fishTable','fishResults','cargoBook','cargoNotes','cargoDepot','cargoParcel','cargoUnload','riverTownGate','riverCoastDock'].includes(id)){id='boatObservation';toast('Gunakan perahu untuk kembali ke pos riset.');}
  if(world.region==='coast'&&((id==='coastFishPoint'||id==='coastBoatObservation')!==(world.position.x>18))){id=world.position.x>18?'coastBoatObservation':'coastBoatStart';toast('Gunakan perahu untuk berpindah dermaga.');}
  if(id==='receiverC'&&!rimba.cOpen){toast('Jalur C masih ditutup. Minta konfirmasi Pak Damar.');id='damar';}
  closePanel(); if (running !== undefined) world.running = running;
  const place = world.places.find(p => p.id === id);
  if(!place) return;
  // Stop in front of the object instead of overlapping the NPC or sample bottle.
  const approach = id==='poolRamp'?poolExit:id==='poolBuoy'?poolMarker:id==='boatStart'||id==='boatObservation'||id==='coastBoatStart'||id==='coastBoatObservation'?{x:place.x,z:place.z}:{ x: place.x, z: place.z + world.approach(id) };
  const ok = world.goTo(approach, () => {
    if($('toast').textContent?.startsWith(`Menuju ${place.short}.`)) $('toast').hidden=true;
    world!.facePoint(place);
    interactAt(id);
  });
  toast(ok ? `Menuju ${place.short}. Gerakkan analog/WASD atau pilih Berhenti untuk membatalkan.` : 'Tujuan tidak dapat dicapai. Pilih jalur lain di peta.');
}
function openPlan(id: 'sampleA' | 'sampleB') {
  world?.setInteractionPose('read');
  openPanel('Rancang pengamatanmu', `
    <p>Sebelum mengambil sampel, pilih alat dan variabel yang sesuai untuk membandingkan kekeruhan.</p>
    <form id="plan-form" class="form-grid">
      <label>Alat pengamatan<select name="tool" required><option value="">Pilih alat</option><option value="thermometer">Termometer</option><option value="turbidity">Alat kekeruhan virtual</option><option value="ruler">Penggaris</option></select></label>
      <label>Variabel yang dibandingkan<select name="variable" required><option value="">Pilih variabel</option><option value="location">Lokasi pengambilan sampel</option><option value="bottle">Warna botol</option></select></label>
      <label>Kondisi yang dibuat sama<select name="control" required><option value="">Pilih kondisi</option><option value="rain">Kondisi hujan dan waktu pengambilan</option><option value="different">Waktu dan hujan berbeda</option></select></label>
      <p id="plan-feedback" class="feedback" role="status"></p><button class="primary" type="submit">Simpan rencana & lanjutkan</button>
    </form>`, 'M01 · RENCANA PENYELIDIKAN');
  $<HTMLFormElement>('plan-form').onsubmit = e => {
    e.preventDefault(); const data = new FormData(e.currentTarget as HTMLFormElement);
    const ok = dispatch({ type: 'plan', tool: String(data.get('tool')), variable: String(data.get('variable')), control: String(data.get('control')) });
    if (ok) interactAt(id);
    else $('plan-feedback').textContent = 'Bandingkan lokasi dengan alat kekeruhan. Samakan kondisi hujan dan waktu, bukan menggantinya.';
  };
}
function interactAt(id: PlaceId) {
  if(canopyTrail?.place===id && !classroom && !storageBlocked && world?.region==='rimba') {
    const place=world.places.find(p=>p.id===id),{mode,route}=canopyTrail;
    const run=expedition.canopy?.[mode];
    if(place && run?.step==='trail' && run.route===route && Math.hypot(world.position.x-place.x,world.position.z-place.z)<=world.interactionRadius+.05) {
      canopyTrail=undefined;
      void saveCanopy(mode,nextCanopy(run)).then(ok=>{if(ok && !classroom) showCanopy(mode);});return;
    }
  }
  openWorldPlace(id);
  if(!classroom && panel.open && !travelling && !storageBlocked && world?.region==='geopark' &&
     (id==='geoReturn'||id==='geoMuster') && ridgeComplete(expedition.ridge,'A09')) {
    const button=document.createElement('button');
    button.className='secondary';button.type='button';
    button.textContent=id==='geoReturn'?'Naik lift tebing':'Turun ke terminal';
    button.onclick=()=>void takeCliffLift(id==='geoReturn');
    $('panel-content').append(button);
  }
  if (id==='damar' && !classroom && world?.region==='rimba' && panel.open &&
      !storageBlocked && !travelling && !$('damar-canopy')) {
    const offer=document.createElement('button');
    offer.id='damar-canopy';offer.className='secondary';offer.textContent='A03 · Suar Padam di Rimba';
    offer.onclick=()=>showCanopy();$('panel-content').append(offer);
  }
}
function openWorldPlace(id: PlaceId) {
  if (classPaused() || classBusy) return;
  if (classroom && ['shopEntrance','cosmeticShop','wardrobe'].includes(id)) { toast('Butik dan lemari tersedia dalam Mode Petualangan.'); return; }
  if(world?.cargo.aboard){cargoUI.exit();return;}
  if(world?.region==='coast'&&divingUI.special(id)){divingUI.interact(id);return;}
  if(world?.dive.equipped){toast('Lepas perlengkapan selam di lemari sebelum memakai aktivitas lain.');return;}
  if(world?.region==='space'&&expeditionUI.special(id)){expeditionUI.interact(id);return;}
  if(world?.region==='space'&&!world.expedition.landControls)return;
  if(world?.rov.active){pressureUI.map();return;}
  if(world?.boat.aboard&&started){if(world.boat.dock){if(!world.exitBoat())toast('Titik turun terhalang. Sandar dengan benar.');}else if(!world.moorBoat())toast('Dekati tanda sandar dahulu.');return;}
  flushMarketCarry();
  const place = world?.places.find(p => p.id === id);
  if (!world || !started || travelling || !place || Math.hypot(world.position.x-place.x,world.position.z-place.z)>world.interactionRadius+.05) return;
  if(fieldMode && !classroom){
    if(fieldUI.station(id))return;
    const transit=['observatory','spaceReturn','geoTerminal','geoReturn','riverCoastDock','coastReturn','workshopGate','workshopTownGate','gardenGate','townGate','rimbaGate','forestTownGate','riverGate','riverTownGate','boatStart','boatObservation','coastBoatStart','coastBoatObservation','poolRamp'];
    if(!transit.includes(id)){
      openPanel(place.short,'<p>Objek ini tersedia dalam kegiatan misi.</p><button class="primary" id="field-use-mission">Gunakan dalam mode misi</button><button class="secondary" id="field-resume">Lanjut menjelajah</button>','JELAJAH BEBAS');
      $('field-use-mission').onclick=()=>{setFieldMode(false);closePanel();interactAt(id);};
      $('field-resume').onclick=closePanel;return;
    }
  }
  const dedicatedSide = id === spacePowerPlace.id || id === trainingCartPlace.id || [...sideGardenPlaces, ...geoLessonStations].some(place => place.id === id)
    ? sideLessonIds.find(key => sideLessons[key].start === id || sideLessons[key].tasks.some(task => task.place === id))
    : undefined;
  const activeSide = isSideLesson(travel.activeMission) ? travel.activeMission : undefined;
  const side = dedicatedSide ?? activeSide;
  if (side && (sideLessons[side].start === id || sideLessons[side].tasks.some(task => task.place === id))) {
    if (!allowMission(side)) return;
    if (travel.activeMission !== side) { travel.activeMission = side; updateMission(); persist(); }
    world.beginInteraction(id, id === 'warga' || id === 'sari' || id === 'damar' ? 'greet' : 'read');
    sideLessonUI.station(side, id);
    return;
  }
  if (travel.activeMission === 'M20' || id === 'wasteAudit') {
    const indicator = restorationIds.find(key => restorationIndicators[key].place === id);
    if (indicator || id === 'nara') {
      if (!allowMission('M20')) return;
      activateRestoration();
      world.beginInteraction(id, id === 'nara' ? 'greet' : 'read');
      if (indicator) restorationUI.audit(indicator);
      else restorationUI.mentor();
      return;
    }
  }
  const scenario = environmentIds.find(key => environmentScenarios[key].place.id === id);
  if (scenario) {
    world.beginInteraction(id, 'none');
    environmentUI.scenario(scenario, travel.activeMission === environmentScenarios[scenario].mission ? 'mission' : 'class');
    return;
  }
  if(world.region==='town'&&id==='warga'&&travel.activeMission==='M04'){
    world.beginInteraction(id,'greet');cargoUI.mentor();return;
  }
  if(world.region==='river'&&(isCargoPlace(id)||id==='lestari'&&travel.activeMission==='M04')){
    if (!allowMission('M04')) return;
    if (!allowMission('M04')) return;    travel.activeMission = 'M04';updateMission();
    world.beginInteraction(id,id==='lestari'?'greet':id==='cargoBook'||id==='cargoNotes'?'read':'none');
    if(id==='lestari')cargoUI.receiver();
    else if(id==='cargoDepot')cargoUI.depot();
    else if(id==='cargoParcel')cargoUI.parcel();
    else if(id==='cargoUnload')cargoUI.unload();
    else cargoUI.source(id);
    return;
  }
  if (world.region === 'town' && (id === 'bodyControlBench' || id === 'ratri' && travel.activeMission === 'M15')) {
    if (travel.activeMission !== 'M15') {
      if (!allowMission('M15')) return;      travel.activeMission = 'M15';
      updateMission();
      persist();
    }
    world.beginInteraction(id, id === 'ratri' ? 'greet' : 'none');
    if (id === 'ratri') bodyControlUI.mentor();
    else bodyControlUI.station();
    return;
  }
  if (world.region === 'town' && (id === 'ratri' || id === 'healthBench')) {
    if (!allowMission('M09')) return;    travel.activeMission = 'M09';
    updateMission();
    world.beginInteraction(id, id === 'ratri' ? 'greet' : 'none');
    if (id === 'ratri') healthUI.mentor();
    else healthUI.station();
    return;
  }
  if (world.region === 'town' && (isCellLabPlace(id) || id === 'nara' && travel.activeMission === 'M08')) {
    if (!allowMission('M08')) return;    travel.activeMission = 'M08';
    updateMission();
    world.beginInteraction(id, id === 'nara' ? 'greet' : 'none');
    if (id === 'nara') cellUI.mentor();
    else if (id === 'cellNotes') cellUI.notes();
    else if (id === 'cellScope') cellUI.scope();
    else cellUI.model();
    return;
  }
  if(world.region==='town'&&(marketPlaces.some(p=>p.id===id)||travel.activeMission==='M02'&&(id==='warga'||id==='nara'))){if (!allowMission('M02')) return;travel.activeMission='M02';updateMission();world.beginInteraction(id,id==='warga'||id==='nara'?'greet':'measure');marketUI.interact(id);return;}
  if(id==='shopEntrance'){clearInput();world.goTo({x:-12,z:6.5},()=>interactAt('cosmeticShop'));return;}
  if(id==='cosmeticShop'){if(!insideShop(world.position)){toast('Masuk melalui pintu butik, lalu dekati meja Kak Mira.');return;}shopUI.open();return;}
  if(id==='wardrobe'){wardrobeUI.open();return;}
  if(id==='observatory'||id==='spaceReturn'){
    world.beginInteraction(id,'read');
    openPanel(id==='observatory'?'Observatorium Kota · pengantar simulasi':'Terminal kembali ke Kota',`<p>${id==='observatory'?'Masuk area persiapan, berjalan ke kendaraan dan naik melalui pintu. Perjalanan dipersingkat sebagai simulasi ekspedisi pendidikan.':'Naik kendaraan di dok untuk kembali ke Kota. Seluruh checkpoint tetap tersimpan.'}</p><button class="primary" id="enter-region">${id==='observatory'?'Masuk Simulasi Antariksa':'Naik kendaraan kembali'}</button>`,'W01 ↔ W08 · SIMULASI');
    if(!classroom) {
      const mission=id==='observatory'?'A10':'A11';
      const offer=document.createElement('button');offer.type='button';offer.className='secondary';
      offer.textContent=mission+' · '+orbit[mission].title;offer.onclick=()=>showOrbit(mission);
      $('panel-content').append(offer);
      if(id==='observatory') {
        const mapButton=document.createElement('button');mapButton.type='button';mapButton.className='secondary';
        mapButton.textContent='Peta suar';mapButton.onclick=showBeacons;$('panel-content').append(mapButton);
      }
    }
    let requested=false;
    $('enter-region').onclick=async()=>{if(requested)return;requested=true;if(id==='observatory'){await changeRegion('space');if(world?.region==='space')world.beginPreparation();}else await expeditionUI.action('board');};return;
  }
  if(world.region==='space'){if(!allowMission('M07'))return;world.beginInteraction(id,id==='spaceNara'?'greet':'read');spaceUI.interact(id);return;}
  if(id==='geoTerminal' ||id==='geoReturn'){
    const target:RegionId=id==='geoTerminal'?'geopark':'workshop';world.beginInteraction(id,'read');
    openPanel(`Terminal menuju ${regions[target].name}`,`<p>Kunjungan singkat. Seluruh bukti dan kendaraan wilayah lain tetap tersimpan.</p><button class="primary" id="enter-region">Berangkat ke ${regions[target].name}</button>`,'W06 ↔ W07');
    $('enter-region').onclick=()=>void changeRegion(target);
    if(!classroom) {
      const mission=id==='geoTerminal'?'A07':'A08';
      const offer=document.createElement('button');offer.type='button';offer.className='secondary';
      offer.textContent=mission+' · '+ridge[mission].title;offer.onclick=()=>showRidge(mission);
      $('panel-content').append(offer);
    }
    return;
  }
  if(world.region==='geopark'){if(!allowMission('M13'))return;world.beginInteraction(id,id==='raka'?'greet':'read');geoparkUI.interact(id);return;}
  if(id==='riverCoastDock' ||id==='coastReturn'){
    const target:RegionId=id==='riverCoastDock'?'coast':'river';world.beginInteraction(id,'read');
    openPanel(`Dermaga menuju ${regions[target].name}`,`<p>Perahu wilayah ini diparkir aman. Semua bukti dan isi tas tetap tersimpan. Perjalanan singkat menuju dermaga ${regions[target].name}.</p><button class="primary" id="enter-region">Berangkat ke ${target==='coast'?'Pesisir':'Sungai'}</button>`, 'W04 ↔ W05 · PERJALANAN');
    $('enter-region').onclick=()=>void changeRegion(target);
    if(!classroom) {
      const mission:EstuaryId=id==='riverCoastDock'?'A04':'A05';
      const offer=document.createElement('button');offer.type='button';offer.className='secondary';
      offer.textContent=mission+' · '+estuary[mission].title;offer.onclick=()=>showEstuary(mission);
      $('panel-content').append(offer);
    }
    addFerryButton();return;
  }
  if (world.region === 'coast' && (id === 'lighthouseBook' || id === 'lighthouseStation' || id === 'coastLestari' && travel.activeMission === 'M11')) {
    if (travel.activeMission !== 'M11') {
      if (!allowMission('M11')) return;      travel.activeMission = 'M11';
      updateMission();
      persist();
    }
    world.beginInteraction(id, id === 'coastLestari' ? 'greet' : id === 'lighthouseBook' ? 'read' : 'none');
    if (id === 'coastLestari') lighthouseUI.mentor();
    else if (id === 'lighthouseBook') lighthouseUI.book();
    else lighthouseUI.bench();
    return;
  }
  if(world.region==='coast'&&(pressurePlaces.some(p=>p.id===id)||id==='coastLestari'&&travel.activeMission==='M16-E1')){if(!allowMission('M16-E1'))return;world.beginInteraction(id,id==='coastLestari'?'greet':'read');pressureUI.interact(id);return;}
  if(world.region==='coast'){if(!allowMission('S16'))return;world.beginInteraction(id,id==='coastLestari'?'greet':'read');coastalUI.interact(id);if(id==='coastBoatObservation' && expedition.estuary?.buoy) addFerryButton();return;}
  if(id==='workshopGate' ||id==='workshopTownGate'||id==='gardenGate'||id==='townGate'||id==='rimbaGate'||id==='forestTownGate'||id==='riverGate'||id==='riverTownGate') {
    const target: RegionId = id==='workshopGate'?'workshop':id==='gardenGate'?'garden':id==='rimbaGate'?'rimba':id==='riverGate'?'river':'town';
    world.beginInteraction(id,'read');
    openPanel(`Gerbang menuju ${regions[target].name}`, `<p>Masuk ke ${regions[target].name}. Semua misi dan isi tas tetap tersimpan.</p><button class="primary" id="enter-region">Masuk ${regions[target].name}</button>`,`${regions[target].code} · PERJALANAN`);
    $('enter-region').onclick=()=>void changeRegion(target); return;
  }
  if (world.region === 'workshop' && (id === 'corrosionBook' || id === 'reactionBench' ||
      id === 'corrosionBench' || id === 'bima' && travel.activeMission === 'M18')) {
    if (travel.activeMission !== 'M18') {
      if (!allowMission('M18')) return;      travel.activeMission = 'M18';
      updateMission();
      persist();
    }
    world.beginInteraction(id, id === 'bima' ? 'greet' : id === 'corrosionBook' ? 'read' : 'none');
    if (id === 'bima') corrosionUI.mentor();
    else if (id === 'corrosionBook') corrosionUI.book();
    else if (id === 'reactionBench') corrosionUI.demo();
    else corrosionUI.bench();
    return;
  }
  if (world.region === 'workshop' && (id === 'separationBook' || id === 'particleBench' ||
      id === 'separationBench' || id === 'bima' && travel.activeMission === 'M12')) {
    if (travel.activeMission !== 'M12') {
      if (!allowMission('M12')) return;      travel.activeMission = 'M12';
      updateMission();
      persist();
    }
    world.beginInteraction(id, id === 'bima' ? 'greet' : id === 'separationBook' ? 'read' : 'none');
    if (id === 'bima') separationUI.mentor();
    else if (id === 'separationBook') separationUI.book();
    else if (id === 'particleBench') separationUI.particles();
    else separationUI.bench();
    return;
  }
  if (world.region === 'workshop' && (id === 'liftBook' || id === 'liftBench' || id === 'bima' && travel.activeMission === 'M10')) {
    if (!allowMission('M10')) return;    travel.activeMission = 'M10';
    updateMission();
    world.beginInteraction(id, id === 'bima' ? 'greet' : id === 'liftBook' ? 'read' : 'none');
    if (id === 'bima') liftUI.mentor();
    else if (id === 'liftBook') liftUI.book();
    else liftUI.bench();
    return;
  }
  if(world.region==='workshop'&&(hydraulicPlaces.some(p=>p.id===id)||id==='bima'&&travel.activeMission==='M16-E2')){if(!allowMission('M16-E2'))return;world.beginInteraction(id,id==='bima'?'greet':'measure');hydraulicUI.interact(id);return;}
  if(world.region==='workshop'&&(energyPlaces.some(p=>p.id===id)||id==='bima'&&travel.activeMission==='M17-E3')){if(!allowMission('M17-E3'))return;world.beginInteraction(id,id==='bima'?'greet':'measure');energyUI.interact(id);return;}
  if(world.region==='workshop'&&(electromagnetPlaces.some(p=>p.id===id)||id==='bima'&&travel.activeMission==='M17-E2')){if(!allowMission('M17-E2'))return;world.beginInteraction(id,id==='bima'?'greet':'measure');electromagnetUI.interact(id);return;}
  if(world.region==='workshop'){if(!allowMission('M17-E1'))return;world.beginInteraction(id,id==='bima'?'greet':id==='circuitBoard'?'plant':'measure');workshopUI.interact(id);return;}
  if(world.region==='river'&&(pontoonPlaces.some(p=>p.id===id)||id==='lestari'&&travel.activeMission==='M16-E4')){if(!allowMission('M16-E4'))return;world.beginInteraction(id,id==='lestari'?'greet':'measure');pontoonUI.interact(id);return;}
  if(world.region==='river'&&(id==='poolRamp'||id==='poolBuoy'||id==='densityBook'||id==='floatBench'||id==='lestari'&&travel.activeMission==='S14')){if(!allowMission('S14'))return;world.beginInteraction(id,id==='lestari'?'greet':'read');buoyancyUI.interact(id);return;}
  if(world.region==='river'&&(id==='boatStart'||id==='boatObservation'||id==='flowBook'||id==='irrigationNotes'||id==='irrigationScreen'||id==='cleaningRack'||id==='P1'||id==='P2'||id==='P3'||id==='lestari'&&travel.activeMission==='S15')){if(id!=='boatStart'&&id!=='boatObservation'&&!allowMission('S15'))return;world.beginInteraction(id,id==='lestari'?'greet':'read');irrigationUI.interact(id);return;}
  if(world.region==='river'){if(!allowMission('S13'))return;world.beginInteraction(id,id==='lestari'?'greet':'read');riverUI.interact(id);return;}
  if (world.region === 'rimba' && (isForestFoodPlace(id) || travel.activeMission === 'M06' && (id === 'damar' || id === 'forestResearch'))) {
    if (!allowMission('M06')) return;    travel.activeMission = 'M06';
    updateMission();
    world.beginInteraction(id, id === 'damar' ? 'greet' : 'none');
    if (isForestFoodPlace(id)) forestFoodUI.station(id);
    else if (id === 'damar') forestFoodUI.mentor();
    else forestFoodUI.board();
    return;
  }
  if (world.region === 'rimba' && (isAlbumId(id) || travel.activeMission === 'M05' && (id === 'damar' || id === 'forestResearch'))) {
    if (!allowMission('M05')) return;    travel.activeMission = 'M05';
    updateMission();
    world.beginInteraction(id, id === 'damar' ? 'greet' : id === 'forestResearch' ? 'read' : 'none');
    if (isAlbumId(id)) albumUI.observe(id);
    else if (id === 'damar') albumUI.mentor();
    else albumUI.classify();
    return;
  }
  if (world.region === 'rimba') {
    const zone = rimbaZones.find(zone => zone.id === id);
    if (zone) {
      world.beginInteraction(id, 'none');
      openPanel(zone.short, `<p>${zone.detail}</p>`, 'W03 · JALUR AMAN');
      return;
    }
  }
  if(world.region==='rimba'&&(solidPlaces.some(p=>p.id===id)||id==='damar'&&travel.activeMission==='M16-E3')){if(!allowMission('M16-E3'))return;world.beginInteraction(id,id==='damar'?'greet':'measure');solidUI.interact(id);return;}
  if(world.region==='rimba') {if(!allowMission('W03-LOG01'))return;rimbaSession.flush();world.beginInteraction(id,id==='damar'?'greet':'read');rimbaUI.interact(id);return;}
  if (world.region === 'garden' && (id === 'seedsBook' || id === 'inheritanceBench' ||
      id === 'fermentationBench' || id === 'sari' && travel.activeMission === 'M19')) {
    if (travel.activeMission !== 'M19') {
      if (!allowMission('M19')) return;      travel.activeMission = 'M19';
      updateMission();
      persist();
    }
    world.beginInteraction(id, id === 'sari' ? 'greet' : id === 'seedsBook' ? 'read' : 'none');
    if (id === 'sari') seedsUI.mentor();
    else if (id === 'seedsBook') seedsUI.book();
    else seedsUI.station(id === 'inheritanceBench' ? 'seed' : 'ferment');
    return;
  }
  if(world.region==='garden' && (isGreenhousePlace(id) || id==='sari' && travel.activeMission==='M03')) {
    if (!allowMission('M03')) return;    travel.activeMission = 'M03';
    updateMission();
    world.beginInteraction(id,id==='sari'?'greet':'read');
    if (greenhouse.borrowed && (id==='heatMeter' || id==='heatInside' || id==='heatOutside')) world.setInteractionPose('measure');
    greenhouseUI.interact(id);
    return;
  }
  if(world.region==='garden') { if(!allowMission('M14'))return;world.beginInteraction(id,id==='sari'?'greet':'read'); gardenUI.interact(id); return; }
  if (id === 'nara' || progress.accepted) {
    const pose: InteractionPose = id === 'nara' || id === 'warga' ? 'greet' : id === 'book' || id === 'rain' ? 'read' : id === 'sampleA' || id === 'sampleB' ? 'sample' : 'measure';
    world.beginInteraction(id, pose);
  }
  if (!allowMission('M01')) return;
  if (id === 'nara') {
    if (!progress.accepted) {
      openPanel('Halo, penjelajah muda!', `<div class="speaker"><span class="avatar-badge">N</span><div><strong>Bu Nara</strong><small>Guru & mentor sains</small></div></div><p>Warga melihat air sungai lebih keruh setelah hujan. Kita perlu mencari penjelasan sebelum memilih tindakan.</p><blockquote>“Pendapat adalah awal pertanyaan. Pengamatan dan percobaan membantu kita memeriksanya.”</blockquote><p>Temui Pak Wira, baca buku serta catatan hujan, lalu bandingkan sampel A dan B. Dua botol berlabel dan alat kekeruhan akan kupinjamkan.</p><button class="primary" id="accept-mission">Terima misi M01 ${icon('arrow')}</button>`, 'M01 · DETEKTIF AIR KOTA');
      $('accept-mission').onclick = () => { dispatch({ type: 'accept' }); closePanel(); };
    } else if (progress.trial === 35) openConclusion();
    else {
      const next = steps(progress).find(s => !s.done)!;
      openPanel('Ikuti bukti, satu per satu', `<p>Kita belum bisa menyimpulkan hanya dari tampilan air. Lengkapi sumber pengetahuan, kedua sampel, dan uji penahan sedimen.</p><div class="callout"><strong>Langkah berikutnya</strong><p>${next.title} — ${next.detail}</p></div><button class="primary" id="next-guide">Menuju petunjuk ${icon('arrow')}</button>`,'BU NARA · MENTOR SAINS');
      $('next-guide').onclick = () => navigate(next.place as PlaceId);
    }
    return;
  }
  if (!progress.accepted) { toast('Temui Bu Nara terlebih dahulu untuk menerima alat dan misi.'); return; }
  if (id === 'warga') {
    openPanel('Air keruh setelah hujan', `<div class="speaker"><span class="avatar-badge amber">W</span><div><strong>Pak Wira</strong><small>Warga Kota Sains</small></div></div><blockquote>“Menurut saya, semua air keruh pasti berasal dari limbah. Apa benar begitu?”</blockquote><p>Ini adalah <strong>dugaan warga</strong>, belum fakta yang teruji. Kita perlu membandingkannya dengan pengukuran dan informasi lokasi.</p><button class="primary" id="record-hypothesis">Catat sebagai dugaan</button>`, 'M01 · DUGAAN AWAL');
    $('record-hypothesis').onclick = () => { dispatch({ type: 'hypothesis' }); closePanel(); };
  } else if (id === 'book' || id === 'rain') {
    const card = cards[id];
    openPanel(card.title, `<div class="reading-illustration">${icon(id === 'book' ? 'book' : 'map')}<span>${id === 'book' ? 'HUJAN → LIMPASAN → SUNGAI' : 'A · LAHAN TERBUKA / B · TEPIAN HIJAU'}</span></div><p>${card.text}</p><div class="callout">${id === 'book' ? 'Air jernih tidak otomatis aman diminum. Kekeruhan bukan uji keamanan air.' : 'Kedua sampel menggunakan sesi hujan simulasi 09.00 yang sama; bukan waktu nyata.'}</div><small class="source">${card.source}</small><button class="primary" id="record-source">Catat di jurnal</button>`, 'SUMBER PENGETAHUAN');
    $('record-source').onclick = () => { dispatch({ type: 'read', source: id }); closePanel(); };
  } else if (id === 'sampleA' || id === 'sampleB') {
    if (!progress.plan) { openPlan(id); return; }
    const key = id === 'sampleA' ? 'A' : 'B'; const reading = progress.samples[key];
    openPanel(`Sampel ${key} · ${key === 'A' ? 'lahan terbuka' : 'titik pembanding'}`, `<p>${key === 'A' ? 'Air sungai dekat jalur limpasan dari lahan terbuka.' : 'Air dari titik pembanding dengan tepian bervegetasi.'} Gunakan botol berlabel ${key} yang terpisah.</p><div class="instrument"><span>INDEKS KEKERUHAN MODEL</span><strong>${reading ? reading.value : '—'}<small>/100</small></strong><div class="meter"><i style="width:${reading?.value ?? 0}%"></i></div><small>${reading ? 'Tercatat · hujan simulasi 09.00' : 'Belum diukur'}</small></div><p class="model-note">Skala simulasi, bukan satuan laboratorium (NTU). Angka tidak menentukan kelayakan minum.</p><button type="button" class="secondary" data-instrument="${id}">Lihat botol 3D</button><button class="primary" id="measure">${reading ? 'Lihat pengukuran tersimpan' : `Ambil & ukur sampel ${key}`} ${icon('flask')}</button>`, 'M01 · PENGUKURAN');
    $('measure').onclick = () => { dispatch({ type: 'measure', sample: key }); interactAt(id); world?.setInteractionPose('measure'); };
  } else if (id === 'barrier') {
    openPanel('Uji jalur limpasan', `<p>Pasang <strong>model penahan sedimen</strong> pada aliran dari lahan terbuka. Ulangi pengamatan dengan kondisi hujan yang sama. Hanya penahan sedimen yang diubah.</p><div class="comparison"><div><small>A · SEBELUM</small><strong>${progress.samples.A?.value ?? '—'}</strong></div><span>→</span><div><small>A · SESUDAH</small><strong>${progress.trial ?? '—'}</strong></div></div><p class="model-note">Indeks model /100 · B awal ${progress.samples.B?.value ?? '—'} · Bukan uji keamanan minum.</p><p id="trial-feedback" role="status"></p><button class="primary" id="run-trial">${progress.trial ? 'Lihat kembali hasil uji' : 'Pasang penahan & uji ulang'}</button>${progress.trial ? '<button class="secondary" id="return-nara">Diskusikan dengan Bu Nara</button>' : ''}`, 'M01 · SATU VARIABEL DIUBAH');
    $('run-trial').onclick = () => {
      if (dispatch({ type: 'trial' })) interactAt('barrier');
      else $('trial-feedback').textContent = 'Belum siap: catat dugaan Pak Wira, baca buku dan catatan hujan, lalu ukur A dan B.';
    };
    if (progress.trial) $('return-nara').onclick = () => navigate('nara');
  }
}
function openConclusion() {
  openPanel(progress.completed ? 'Penyelidikan selesai!' : 'Apa yang didukung bukti?', `${progress.completed ? '<div class="success-banner">✓ M01 selesai · Lencana Penyelidik Air · 100 XP</div>' : ''}<p>Data awal A <strong>70</strong>, B <strong>20</strong>. Sesudah penahan sedimen, A menjadi <strong>35</strong> dengan hujan yang sama.</p><p>Pilih kesimpulan yang menghubungkan hasil uji dengan batas bukti:</p><div class="answer-list">${conclusions.map(a => `<button class="answer" data-answer="${a.id}">${a.text}</button>`).join('')}</div><p id="conclusion-feedback" class="feedback" role="status"></p><p class="model-note">Hasil simulasi memerlukan telaah guru. Tidak ada pengujian air nyata dalam prototipe.</p>`, 'M01 · KESIMPULAN BERDASARKAN BUKTI');
  document.querySelectorAll<HTMLButtonElement>('[data-answer]').forEach(b => {
    b.onclick = () => {
      if (dispatch({ type: 'conclude', answer: b.dataset.answer! })) {
        openConclusion(); $('conclusion-feedback').textContent = 'Bagus! Kamu membedakan dugaan, hasil pengukuran, dan batas kesimpulan.';
      } else $('conclusion-feedback').textContent = b.dataset.answer === 'drink' ? 'Air lebih jernih belum berarti aman diminum. Data kita hanya tentang kekeruhan.' : 'Jangan menggeneralisasi semua air keruh. Uji kita mendukung kontribusi sedimen di lokasi A.';
    };
  });
}
const explorerProfile=()=>profile(expedition,fieldNotes);
async function saveExplorer(){
  persist();await saveChain;
  return !storageBlocked;
}
async function saveKit(kit:Kit){
  if(classroom||storageBlocked||importBusy||travelling||classBusy)return false;
  const previous=fieldNotes.kit;
  fieldNotes.kit=kit;
  const ok=await saveExplorer();
  if(!ok&&fieldNotes.kit===kit)fieldNotes.kit=previous;
  if(ok)fieldAudio.cue(preferences.effects);
  return ok;
}
function showTree(back:()=>void){
  if(!world||classroom||storageBlocked||importBusy||travelling||classBusy||world.onPatrolFrame)return;
  openPanel('Pohon kemampuan','','EKSPEDISI 2.0');
  panel.classList.remove('character-interaction','npc-conversation');
  world.staticMenu=true;
  mountTree($('panel-content'),explorerProfile(),saveKit,back);
}
function showKit(back:()=>void){
  if(!world||classroom||storageBlocked||importBusy||travelling||classBusy)return;
  world.endInteraction();
  openExplorerKit({
    profile:explorerProfile,open:openPanel,back,tree:()=>showTree(()=>showKit(back)),
    save:saveKit,
    route:region=>{
      if(!world||world.locomotionMode!=='land'||world.pushing||travelling||storageBlocked||classroom)return false;
      if(!started)startPlaying();
      setFieldMode(true);fieldUI.atlas(region);return true;
    },
  });
  world.staticMenu=true;
}
function kitEntry(parent:HTMLElement,back:()=>void){
  if(classroom)return;
  const {level,xp}=explorerProfile();
  const button=document.createElement('button');
  button.type='button';button.className='kit-entry';button.id='open-kit';
  button.textContent=`Profil penjelajah · Lv. ${level} · ${xp} XP ›`;
  button.onclick=()=>showKit(back);
  parent.prepend(button);
}
const patrolUI=createPatrolUI({
  profile:explorerProfile,openKit:showKit,
  world:()=>world,notes:()=>fieldNotes,available:()=>fieldMode&&!classroom&&!travelling&&!storageBlocked&&world?.locomotionMode==='land',
  open:openPanel,close:closePanel,clear:()=>clearInput(),save:saveExplorer,toast,
  cue:low=>fieldAudio.cue(preferences.effects,low),atlas:()=>fieldUI.atlas(travel.region),
});
const fieldUI=createFieldUI({
  vault:()=>showVault(false,()=>fieldUI.atlas(travel.region)),
  patrol:patrolUI.brief,kit:back=>showKit(back),
  notes:()=>fieldNotes, region:()=>travel.region, owned:()=>economy?.owned??[], go:navigate, open:openPanel,
  save:async()=>{
    persist();await saveChain;
    if(storageBlocked)return false;
    world?.setFieldDisplay(fieldNotes);fieldAudio.cue(preferences.effects);return true;
  }, mission:missionJournal, localMap:()=>map(true),
  leave:()=>{setFieldMode(false);closePanel();},
});
function setFieldMode(active:boolean){
  if(!active)patrolUI.stop();
  fieldMode=active;
  if(world)world.fieldMode=active;
  document.body.classList.toggle('field-mode',active);
}
function enterField() {
  if(classroom||!started||storageBlocked)return;
  setFieldMode(true);if(world&&!world.dive.controlled&&!world.rov.active&&!world.cargo.aboard)world.pitch=.29;fieldUI.atlas(travel.region);
}
$('field-enter').onclick=enterField;
$('field-atlas').onclick=()=>fieldUI.atlas();
function journal() {
  if(fieldMode){fieldUI.collection();return;}
  missionJournal();
  if(!classroom && panel.open){
    const button=document.createElement('button');button.className='secondary';button.textContent='Koleksi habitat';
    button.onclick=fieldUI.collection;$('panel-content').prepend(button);
    const records=expedition.canopy;
    if(records) {
      const ledger=document.createElement('details'), heading=document.createElement('summary');
      heading.textContent='A03 · Jurnal penyelamatan';ledger.append(heading);
      for(const mode of ['campaign','solo'] as const) {
        const run=records[mode];if(!run) continue;
        const entry=document.createElement('p');entry.textContent=(mode==='campaign'?'Cerita':'Mandiri')+' · Jalur '+run.route+'. '+windJournal(run);ledger.append(entry);
      }
      $('panel-content').prepend(ledger);
    }
  }
}
function missionJournal() {
  if(travel.activeMission==='M04'||world?.cargo.aboard){cargoUI.journal();return;}
  if (isSideLesson(travel.activeMission)) { sideLessonUI.journal(travel.activeMission); return; }
  if(travel.activeMission==='M20'){restorationUI.journal();return;}
  if(travel.activeMission==='M19'){seedsUI.journal();return;}
  if(travel.activeMission==='M18'){corrosionUI.journal();return;}
  if(travel.activeMission==='M15'){bodyControlUI.journal();return;}
  if(travel.activeMission==='M12'){separationUI.journal();return;}
  if(travel.activeMission==='M11'){lighthouseUI.journal();return;}
  if(travel.activeMission==='M10'){liftUI.journal();return;}
  if(travel.activeMission==='M09'){healthUI.journal();return;}
  if(travel.activeMission==='M08'){cellUI.journal();return;}
  if(travel.activeMission==='M06'){forestFoodUI.journal();return;}
  if(travel.activeMission==='M05'){albumUI.journal();return;}
  if(travel.activeMission==='M03'){greenhouseUI.journal();return;}
  if(travel.activeMission==='M02'){marketUI.journal();return;}
  if(travel.activeMission==='M07'){spaceUI.journal();return;}
  if(travel.activeMission==='M13'){geoparkUI.journal();return;}
  if(travel.activeMission==='M16-E4'){pontoonUI.journal();return;}
  if(travel.activeMission==='M16-E3'){solidUI.journal();return;}
  if(travel.activeMission==='M16-E2'){hydraulicUI.journal();return;}
  if(travel.activeMission==='M16-E1'){pressureUI.journal();return;}
  if(travel.activeMission==='S16'){coastalUI.journal();return;}
  if(travel.activeMission==='M17-E3'){energyUI.journal();return;}
  if(travel.activeMission==='M17-E2'){electromagnetUI.journal();return;}
  if(travel.activeMission==='M17-E1'){workshopUI.journal();return;}
  if(travel.activeMission==='S14'){buoyancyUI.journal();return;}
  if(travel.activeMission==='S15'){irrigationUI.journal();return;}
  if(travel.activeMission==='S13'){riverUI.journal();return;}
  rimbaSession.flush();if(travel.activeMission==='W03-LOG01'){world?.setInteractionPose('read');rimbaUI.journal();return;}
  if(travel.activeMission==='M14') {gardenUI.journal();return;}
  world?.setInteractionPose('read');
  openPanel('Jurnal Sains', `<div class="journal-summary"><span class="mission-tag">M01</span><span>${progress.completed ? 'Penyelidikan selesai' : 'Penyelidikan berlangsung'}</span></div><h3>Dugaan awal</h3><p>${progress.hypothesis ? '“Semua air keruh pasti berasal dari limbah.” — Pak Wira. Status: dugaan, bukan fakta.' : 'Belum dicatat. Temui Pak Wira.'}</p><h3>Sumber pengetahuan</h3>${(['book', 'rain'] as const).map(id => `<div class="journal-entry"><strong>${progress.sources[id] ? '✓' : '○'} ${cards[id].title}</strong>${progress.sources[id] ? `<p>${cards[id].text}</p>` : '<p>Belum dibaca dan dicatat.</p>'}</div>`).join('')}<h3>Data pengamatan</h3><p class="model-note">Indeks model /100, bukan NTU. Semua menggunakan hujan simulasi yang sama.</p><table><thead><tr><th>Sampel</th><th>Awal</th><th>Sesudah uji</th></tr></thead><tbody><tr><td>A · lahan terbuka</td><td>${progress.samples.A?.value ?? 'Belum diukur'}</td><td>${progress.trial ?? 'Belum diuji'}</td></tr><tr><td>B · pembanding</td><td>${progress.samples.B?.value ?? 'Belum diukur'}</td><td>Tidak diuji ulang</td></tr></tbody></table><h3>Rencana & kesimpulan</h3><p>${progress.plan ? 'Alat kekeruhan virtual; lokasi berbeda; kondisi hujan dan waktu pengambilan sama.' : 'Rencana pengamatan belum dibuat.'}</p><p>${progress.completed ? conclusions[0].text : 'Kumpulkan bukti dan lakukan uji sebelum menyimpulkan.'}</p><small class="source">Percobaan kesimpulan: ${progress.attempts.length} · Hadiah: ${progress.reward} XP · Data lokal pada browser ini.</small>`, 'PENEMUAN · DATA · DUGAAN · PERCOBAAN');
}
function inventory() {
  world?.endInteraction();
  openPanel('Tas penjelajah', `${greenhouse.borrowed?'<p><strong>Termometer digital M03</strong> · alat pinjaman rumah semai.</p>':''}${marketInventory(market)}${album.scope ? '<p><strong>Teropong M05</strong> · pinjaman Pos Penjaga. Gunakan di titik pengamatan Rimba.</p>' : ''}<p>Alat esensial dipinjamkan Bu Nara saat misi diterima. Tidak perlu membeli alat.</p><div class="inventory-grid">${[{ name: 'Botol berlabel A', info: progress.samples.A ? 'Terisi · sampel A · indeks 70' : 'Kosong · khusus titik A' }, { name: 'Botol berlabel B', info: progress.samples.B ? 'Terisi · sampel B · indeks 20' : 'Kosong · khusus titik B' }, { name: 'Alat kekeruhan virtual', info: 'Skala model 0–100 · bukan NTU' }, { name: 'Jurnal & peta', info: 'Catatan otomatis setelah pengamatan' }].map(item => `<div class="inventory-item">${icon('flask')}<strong>${item.name}</strong><small>${progress.accepted ? item.info : 'Terima misi untuk meminjam'}</small></div>`).join('')}</div><h3>M16-E4 · Ponton</h3><p>Perlengkapan berada di ${pontoon.cargo==='receiver'?'dermaga penerima':pontoon.cargo==='rack'?'rak awal':'ponton'}; bukan barang tas. ${pontoon.delivered?"Diterima":"Belum diterima"}. S14 tetap terpisah.</p><h3>M16-E3 · Maket pijakan</h3><p>Beban dan penopang tetap pada stasiun Rimba; bukan barang tas. ${solid.records.length}/3 uji sah. Gaya model tidak dihitung dari tas.</p><h3>M16-E2 · Lift hidraulik</h3><p>Peti perlengkapan tetap di meja Bengkel; bukan item tas. ${hydraulic.records.length}/3 pengujian sah. Pulihkan Alat tersedia pada panel lift.</p><h3>M17-E1 · Kabel pengganti</h3><p>${workshop.spareWire?'Kabel di tas; pasang pada terminal yang diperiksa.':workshop.repaired?'Kabel sudah terpasang pada S2–L1.':'Pinjam kabel di rak W06 setelah pemeriksaan lengkap.'}</p><h3>M16-E1 · Sensor ROV</h3><p>${pressure.sensorChecked?'Sensor diperiksa; nol relatif perlu dicatat di dok.':'Ambil dan periksa sensor di rak W05.'}</p><h3>S16 · Pengamatan pesisir</h3><p>Alat pembesaran dan jendela pengamatan digunakan di lokasi; organisme tidak diambil menjadi barang tas.</p><h3>M17-E3 · Energi</h3><p>Penyimpan: ${energy.batteryMWh/1000}/8 Wh. Energi awal 2 Wh berasal dari pengisian sebelum latihan; alat E3 terpisah dari E1/E2.</p><h3>M17-E2 · Alat elektromagnet</h3><p>${electromagnet.core?`Inti terpasang; modul ${electromagnet.coil??"belum ada"}; sumber arus terkontrol virtual terpisah dari E1.`:"Komponen dipinjam di rak halaman daur ulang setelah pengamatan dan rencana."}</p>${gardenInventory(garden)}${rimbaInventory(rimba)}<h3>S13 · Alat pengamatan</h3><p>${river.rod?'Pancing pinjaman dan umpan standar tersedia.':'Pinjam pancing di pos riset W04.'} Ikan dicatat dan dilepaskan; tidak masuk tas atau dijual.</p>${world?.pushing?'<button id="rimba-park-route" class="secondary">Ke bengkel untuk parkir</button>':''}<div class="callout">Botol A dan B terpisah; membaca hasil tersimpan tidak mengambil sampel baru atau menggandakan hadiah.</div>`, 'PERALATAN M01 · M14 · POS RIMBA · S13 · M17-E1 · M17-E2');
  kitEntry($('panel-content'),inventory);
  const recover=$('market-bag-recover');if(recover)recover.onclick=()=>{dispatchMarket({type:'recoverPackage'});inventory();};
  const parkButton=$('rimba-park-route');if(parkButton)parkButton.onclick=()=>navigate('workshop');
}
function regionMapSvg() {
  if (travel.region === 'rimba') return rimbaMapSvg(world?.position, rimba.cOpen, expedition.canopy?.campaign?.step==='complete');
  const r = regions[travel.region], navigation=world?.navigation??r.navigation, isTown = travel.region === 'town';
  return `<svg id="town-map" viewBox="-20 ${travel.region==='workshop'?-35:travel.region==='geopark'?-23:-19} ${travel.region==='workshop'?56:travel.region==='river'||travel.region==='coast'?46:40} ${travel.region==='workshop'?74:travel.region==='geopark'?45:travel.region==='coast'?48:travel.region==='river'?60:38}" role="img" aria-label="Peta ${r.name}"><rect x="-20" y="${travel.region==='workshop'?-35:travel.region==='geopark'?-23:-19}" width="${travel.region==='workshop'?56:travel.region==='coast'?46:40}" height="${travel.region==='workshop'?74:travel.region==='geopark'?45:travel.region==='coast'?48:travel.region==='river'?60:38}" rx="1" fill="#dce4cb"/>${isTown?'<path d="M14-19v38" stroke="#80b5bd" stroke-width="4"/>':''}<path d="M0-17v34M-17 4h33" stroke="#f6e5bc" stroke-width="3"/>${navigation.obstacles.map(o=>`<rect x="${o.x-o.width/2}" y="${o.z-o.depth/2}" width="${o.width}" height="${o.depth}" fill="#a7b99e"/>`).join('')}${travel.region==='river'?cargoMapPaths():''}${r.places.map(p=>`<circle cx="${p.x}" cy="${p.z}" r=".7" fill="${p.color}" stroke="#fff" stroke-width=".25"/><text x="${p.x-1}" y="${p.z-1}" font-size="1" fill="#244b42">${p.short}</text>`).join('')}<circle cx="${world?.position.x??0}" cy="${world?.position.z??6}" r=".6" fill="#163d34" stroke="#fff" stroke-width=".3"/></svg>`;
}
function map(local=false) {
  if(!local&&fieldMode&&!world?.cargo.aboard&&!world?.boat.aboard&&!world?.dive.controlled&&!world?.rov.active&&!(world?.region==='space'&&world.expedition.phase!=='interior')){fieldUI.atlas();return;}
  if(world?.cargo.aboard){cargoUI.map();return;}
  if(world?.region==='coast'&&divingUI.map())return;
  if(world?.region==='space'&&expeditionUI.map())return;
  if(world?.rov.active){pressureUI.map();return;}
  const running = world?.running ?? false;
  world?.endInteraction(); const r=regions[travel.region];
  openPanel(`Peta ${r.name}`, `${travel.region === 'rimba' ? '<p>Pilih salah satu zona atau tujuan misi. Garis putus-putus menandai area tertutup. Jalur C memerlukan konfirmasi Pak Damar.</p>' : '<p>Pilih tujuan. Pemain berjalan di jalur wilayah ini dan berinteraksi saat tiba. Gerbang menghubungkan Kota, Kebun, Rimba, Sungai dan Danau, Bengkel dan Energi, serta Pesisir melalui dermaga Sungai. Geopark dicapai melalui terminal Bengkel. Simulasi Antariksa dicapai melalui Observatorium Kota. Di selatan W05, Persiapan menyelam → Perlengkapan selam → Tangga teluk membuka eksplorasi 3D terbatas; ROV dan jalur perahu tetap terpisah. Air biasa tetap dibatasi. Jalur bertanda dapat dilalui perahu; naik dan turun melalui dermaga. Ini tidak membuka izin berenang di seluruh sungai.</p>'}<div class="map-layout${travel.region === 'rimba' ? ' rimba-map-layout' : ''}">${regionMapSvg()}<div class="destination-list">${(world?.places??r.places).filter(p=>!world?.boat.aboard||p.id===world.boat.docks.research.place||p.id===world.boat.docks.irrigation.place).map(p=>`<button data-destination="${p.id}"><span class="place-dot" style="background:${p.color}"></span>${p.short}${p.id==='receiverC'&&!rimba.cOpen?' · terkunci':''}${icon('arrow')}</button>`).join('')}</div></div>`, `${r.code} · JELAJAH WILAYAH`);
  document.querySelectorAll<HTMLButtonElement>('[data-destination]').forEach(b=>{b.onclick=()=>navigate(b.dataset.destination as PlaceId, running);});
}
function updateRegionUI() {
  const r=regions[travel.region];
  document.querySelector('.welcome-world-label')!.innerHTML=`<span class="live-dot"></span> ${r.code} / ${r.name.toUpperCase()} <span>Lingkungan belajar 3D</span>`;
  document.querySelector('.location')!.innerHTML=`<span class="live-dot"></span><div>${r.name}<small>${r.code} · ${travel.region==='geopark'?'KELAS VIII':travel.region==='workshop'?'KELAS IX':travel.region==='garden'?'KELAS IX / VII':'KELAS VII'}</small></div>`;
  document.querySelector('.world-note > span:last-child')!.textContent=r.name.toUpperCase();
  $('mini-map').setAttribute('aria-label',`Buka peta ${r.name}`);
  $('mini-map').innerHTML=`${regionMapSvg()}<span>${icon('map')} Peta wilayah <kbd>M</kbd></span>`;
  $('world').setAttribute('aria-label',`Dunia 3D ${r.name}. Gunakan WASD atau kontrol sentuh untuk berjalan.`);
}
function refreshWorld() {world?.setCliffLift(!classroom && ridgeComplete(expedition.ridge,'A09'));world?.setFerryService(!classroom && estuaryComplete(expedition.estuary,'A06'));world?.setCanopyRestored(!classroom && expedition.canopy?.campaign?.step==='complete');world?.setFieldDisplay(fieldNotes);world?.setEnvironment(environment);world?.setLighthouseBeacon(lighthouse.restored);world?.setCargo(cargo);refreshGreenhouse();world?.setMarket(market);world?.setSpace(space);world?.setGeopark(geopark);world?.setGeoparkSideExercise(sideRouteActive());world?.setPontoon(pontoon);world?.setSolid(solid);world?.setHydraulic(hydraulic);world?.setPressureChecked(pressure.sensorChecked);world?.setCoastal(coastal);world?.setEnergy(energy);world?.setElectromagnet(electromagnet);world?.setWorkshop(workshop);world?.setIrrigation(irrigation);world?.setTrial(progress.trial===35);world?.setGarden(garden);world?.setRimba(rimba);}
async function changeRegion(target: RegionId) {
  if(!world||travelling||world.region===target||world.cargo.aboard||classPaused()||classBusy) return;
  canopyTrail=undefined;
  greenhouseUI.recover();
  greenhouseUI.pause();divingUI.pause();flushMarketCarry();marketUI.pause();spaceUI.pause();geoparkUI.pause();pontoonUI.pause();solidUI.pause();hydraulicUI.pause();pressureUI.cancel();pressure=settlePressure(pressure,'leave');world?.recoverRov();persist();energyUI.pause();if(energy.supplyOn){energy=settleEnergy(energy);persist();}electromagnetUI.pause();if(world.region==='workshop')dispatchElectromagnet({type:'recover'},undefined,true);buoyancyUI.cancel();irrigationUI.cancel();riverUI.cancel();if(world.region==='rimba')rimbaSession.settle('leave');
  market=settleMarket(market);world.setMarket(market);persist();
  travelling=true; clearInput();closePanel();world.paused=true;
  $('travel-transition').textContent=`Menuju ${regions[target].name}…`;$('travel-transition').hidden=false;
  if(!world.reducedMotion) await new Promise(resolve=>setTimeout(resolve,300));
  try {
    const previousTravel={...travel};travel={region:target,activeMission:fieldMode||classroom||isSideLesson(travel.activeMission)||travel.activeMission==='M20'?travel.activeMission:travel.activeMission==='M19'&&(target==='town'||target==='garden')?'M19':travel.activeMission==='M18'&&(target==='town'||target==='workshop')?'M18':travel.activeMission==='M15'&&target==='town'?'M15':travel.activeMission==='M12'&&(target==='town'||target==='workshop')?'M12':travel.activeMission==='M11'&&['town','river','coast'].includes(target)?'M11':travel.activeMission==='M10'&&(target==='town'||target==='workshop')?'M10':(travel.activeMission==='M05'||travel.activeMission==='M06')&&(target==='town'||target==='rimba')?travel.activeMission:travel.activeMission==='M04'?'M04':travel.activeMission==='M03'?'M03':travel.activeMission==='M02'&&target==='town'?'M02':target==='space'||travel.activeMission==='M07'&&target==='town'?'M07':travel.activeMission==='M13'&&target==='workshop'?'M13':target==='geopark'?'M13':target==='coast'?'S16':target==='workshop'?'M17-E1':target==='garden'?'M14':target==='rimba'?'W03-LOG01':target==='river'?'S13':'M01'};
    persist();await saveChain;if(storageBlocked){travel=previousTravel;return;}
    world.setRegion(target,true);refreshWorld();updateRegionUI();updateMission();
  } finally {$('travel-transition').hidden=true;travelling=false;world.paused=!started||storageBlocked||classPaused()||classBusy;}
}
const sideLessonUI = createSideLessonUI({
  get: id => sideProgress[id], open: openPanel, navigate, preview: view => world?.setSideAstronomy(view),
  send(id: SideLessonId, event: SideLessonEvent, place?: PlaceId) {
    if (!world || !started || storageBlocked || importBusy || travel.activeMission !== id) return 'Aktifkan misi sampingan dahulu.';
    const current = sideProgress[id];
    if (event.type !== 'reset') {
      const expected = event.type === 'accept' ? sideLessons[id].start : sideLessons[id].tasks[current.answers.length]?.place;
      const target = world.places.find(item => item.id === expected);
      if (!target || place !== expected || Math.hypot(world.position.x - target.x, world.position.z - target.z) > world.interactionRadius + .05)
        return 'Dekati lokasi langkah aktif dahulu.';
      if (id === 'S21' && expected === 'geoMuster' && !atGeoMuster(world.position))
        return 'Masuki tanda hijau pada titik kumpul untuk mencatat kedatangan.';
    }
    const result = sideLessonTransition(current, event);
    if (result.ok) {
      sideProgress = { ...sideProgress, [id]: result.progress };
      persist();
      updateMission();
      if (result.progress.completed)
        missionToast(current.reward ? `${id} tuntas di sesi ini.` : `${id} selesai. 50 XP dan 30 Koin Sains.`);
    }
    return result.message;
  },
});

function activateRestoration() {
  if (travel.activeMission === 'M20') return;
  travel.activeMission = 'M20';
  updateMission();
  persist();
}

const restorationUI = createRestorationUI({
  get: () => restoration,
  open: (title, html) => openPanel(title, html, 'M20 · PROYEK AKHIR'),
  navigate,
  async send(event) {
    if (!world || !panel.open || importBusy || storageBlocked) return 'Data proyek belum tersedia.';
    const place = event.type === 'audit' ? restorationIndicators[event.id]?.place : event.type === 'accept' ? 'nara' : undefined;
    if (place) {
      const target = world.places.find(p => p.id === place);
      if (!target || Math.hypot(world.position.x - target.x, world.position.z - target.z) > world.interactionRadius + .05) {
        return 'Dekati lokasi audit atau Bu Nara.';
      }
    }
    const result = restorationTransition(restoration, event);
    if (result.progress !== restoration) {
      restoration = result.progress;
      updateMission();
      persist();
      await saveChain;
      if (restoration.completed && !storageBlocked) missionToast('M20 selesai. 100 XP dan 100 Koin Sains.');
    }
    return result.message;
  },
});

const environmentUI = createEnvironmentUI({
  get: () => environment,
  open: (title, html) => openPanel(title, html, 'SIMULASI LINGKUNGAN'),
  async send(event) {
    if (!world || !panel.open || importBusy || storageBlocked) return 'Data skenario belum tersedia.';
    const result = environmentTransition(environment, event);
    if (result.progress !== environment) {
      environment = result.progress;
      persist();
      await saveChain;
      if (!storageBlocked) world.setEnvironment(environment);
    }
    return result.message;
  },
});

const seedsUI = createSeedsUI({
  get: () => seeds,
  open: (title, html) => openPanel(title, html, 'W02 · M19'),
  navigate,
  send(event, place) {
    if (!world || world.region !== 'garden' || !panel.open || importBusy || storageBlocked) return 'Tindakan belum tersedia.';
    const target = world.places.find(p => p.id === place);
    if (!target || Math.hypot(world.position.x - target.x, world.position.z - target.z) > world.interactionRadius + .05) {
      return 'Dekati Bu Sari atau alat pada stasiun.';
    }
    const result = seedsTransition(seeds, event);
    if (result.progress !== seeds) {
      seeds = result.progress;
      updateMission();
      persist();
      if (seeds.completed) missionToast('M19 selesai. 100 XP dan 100 Koin Sains.');
    }
    return result.message;
  },
});

const corrosionUI = createCorrosionUI({
  get: () => corrosion,
  open: (title, html) => openPanel(title, html, 'W06 · M18'),
  navigate,
  send(event, place) {
    if (!world || !panel.open || importBusy || storageBlocked) return 'Tindakan belum tersedia.';
    if (place) {
      const target = world.region === 'workshop' && world.places.find(p => p.id === place);
      if (!target || Math.hypot(world.position.x - target.x, world.position.z - target.z) > world.interactionRadius + .05) {
        return 'Dekati stasiun atau sumber bacaan di Bengkel.';
      }
    } else if (event.type !== 'finish') {
      return 'Gunakan alat pada stasiun.';
    }
    const result = corrosionTransition(corrosion, event);
    if (result.progress !== corrosion) {
      corrosion = result.progress;
      updateMission();
      persist();
      if (corrosion.completed) missionToast('M18 selesai. 100 XP dan 100 Koin Sains.');
    }
    return result.message;
  },
});

const bodyControlUI = createBodyControlUI({
  classEpisode:()=>bodyControlIds.find(id=>id===classroom?.config.target),
  get: () => bodyControl,
  open: (title, html) => openPanel(title, html, 'W01 · M15'),
  navigate,
  send(event, place) {
    if (!world || world.region !== 'town' || !panel.open || importBusy || storageBlocked) return 'Tindakan belum tersedia.';
    const target = world.places.find(p => p.id === place);
    if (!target || Math.hypot(world.position.x - target.x, world.position.z - target.z) > world.interactionRadius + .05) {
      return 'Dekati Bu Ratri atau meja simulasi.';
    }
    const result = bodyControlTransition(bodyControl, event);
    if (result.progress !== bodyControl) {
      bodyControl = result.progress;
      updateMission();
      persist();
      if (bodyControl.completed) missionToast('M15 selesai. 100 XP dan 100 Koin Sains.');
    }
    return result.message;
  },
});

const separationUI = createSeparationUI({
  get: () => separation,
  open: (title, html) => openPanel(title, html, 'W06 · M12'),
  navigate,
  send(event, place) {
    if (!world || !panel.open || importBusy || storageBlocked) return 'Tindakan belum tersedia.';
    if (place) {
      const target = world.region === 'workshop' && world.places.find(p => p.id === place);
      if (!target || Math.hypot(world.position.x - target.x, world.position.z - target.z) > world.interactionRadius + .05) {
        return 'Dekati meja alat atau sumber di Bengkel.';
      }
    } else if (event.type !== 'finish') {
      return 'Gunakan alat pada stasiun.';
    }
    const result = separationTransition(separation, event);
    if (result.progress !== separation) {
      separation = result.progress;
      updateMission();
      persist();
      if (separation.completed) missionToast('M12 selesai. 100 XP dan 100 Koin Sains.');
    }
    return result.message;
  },
});

const lighthouseUI = createLighthouseUI({
  effectsEnabled:()=>preferences.effects,
  get: () => lighthouse,
  open: (title, html) => openPanel(title, html, 'W05 · M11'),
  navigate,
  send(event, place) {
    if (!world || !panel.open || importBusy || storageBlocked) return 'Tindakan belum tersedia.';
    if (place) {
      const onShore = world.region === 'coast' && !world.boat.aboard && !world.swimming && !world.dive.controlled && !world.rov.active;
      const target = onShore && world.places.find(p => p.id === place);
      if (!target || Math.hypot(world.position.x - target.x, world.position.z - target.z) > world.interactionRadius + .05) {
        return 'Dekati alat atau sumber bacaan di dermaga.';
      }
    } else if (event.type !== 'finish') {
      return 'Gunakan alat di stasiun uji.';
    }
    const result = lighthouseTransition(lighthouse, event);
    if (result.progress !== lighthouse) {
      lighthouse = result.progress;
      world.setLighthouseBeacon(lighthouse.restored);
      updateMission();
      persist();
      if (lighthouse.completed) missionToast('M11 selesai. 100 XP dan 100 Koin Sains.');
    }
    return result.message;
  },
});

const liftUI = createLiftUI({
  get: () => lift,
  open: (title, html) => openPanel(title, html, 'W06 · M10'),
  navigate,
  send(event, place) {
    if (!world || world.region !== 'workshop' || !panel.open || importBusy || storageBlocked) return false;
    const target = world.places.find(p => p.id === place);
    if (!target || Math.hypot(world.position.x - target.x, world.position.z - target.z) > world.interactionRadius + .05) return false;
    const next = liftTransition(lift, event);
    if (next === lift) return false;
    lift = next;
    updateMission();
    persist();
    if (lift.completed) missionToast('Perbandingan usaha tercatat. 100 XP dan 100 Koin Sains.');
    return true;
  },
});

const classHealthEpisode = () => healthIds.find(id=>id===classroom?.config.target);
const healthUI = createHealthUI({
  classEpisode:classHealthEpisode,
  get: () => health,
  open: (title, html) => openPanel(title, html, 'W01 · M09'),
  navigate,
  send(event) {
    if (!world || world.region !== 'town' || !panel.open || importBusy || storageBlocked) return false;
    const target = world.places.find(p => p.id === 'healthBench');
    if (!target || Math.hypot(world.position.x - target.x, world.position.z - target.z) > world.interactionRadius + .05) return false;
    const next = healthTransition(health, event);
    if (next === health) return false;
    health = next;
    updateMission();
    persist();
    if (health.completed) missionToast('Empat sistem tubuh disimpulkan. 100 XP dan 100 Koin Sains.');
    return true;
  },
});

const cellUI = createCellUI({
  get: () => cells,
  open: (title, html) => openPanel(title, html, 'W01 · M08'),
  navigate,
  send(event, place) {
    if (!world || world.region !== 'town' || !panel.open || importBusy || storageBlocked) return false;
    const target = world.places.find(p => p.id === place);
    if (!target || Math.hypot(world.position.x - target.x, world.position.z - target.z) > world.interactionRadius + .05) return false;
    const next = cellTransition(cells, event);
    if (next === cells) return false;
    cells = next;
    updateMission();
    persist();
    if (cells.completed) missionToast('Temuan sel tercatat. 100 XP dan 100 Koin Sains.');
    return true;
  },
});

const forestFoodUI = createForestFoodUI({
  get: () => forestFood,
  open: (title, html) => openPanel(title, html, 'W03 · M06'),
  navigate,
  send(event, place) {
    if (!world || world.region !== 'rimba' || !panel.open || importBusy || storageBlocked) return false;
    const target = world.places.find(p => p.id === place);
    if (!target || Math.hypot(world.position.x - target.x, world.position.z - target.z) > world.interactionRadius + .05) return false;
    const next = forestFoodTransition(forestFood, event);
    if (next === forestFood) return false;
    forestFood = next;
    updateMission();
    persist();
    if (forestFood.completed) missionToast('Jaring kehidupan tercatat. 100 XP dan 100 Koin Sains.');
    return true;
  },
});

const albumUI = createAlbumUI({
  get: () => album,
  open: (title, html) => openPanel(title, html, 'W03 · M05'),
  navigate,
  send(event, place) {
    if (!world || world.region !== 'rimba' || !panel.open || importBusy || storageBlocked) return false;
    const target = world.places.find(p => p.id === place);
    if (!target || Math.hypot(world.position.x - target.x, world.position.z - target.z) > world.interactionRadius + .05) return false;
    const next = albumTransition(album, event);
    if (next === album) return false;
    album = next;
    updateMission();
    persist();
    if (album.completed) missionToast('Album diterima. 100 XP dan 100 Koin Sains.');
    return true;
  },
});

function dispatchCargo(event: CargoEvent, place?: PlaceId) {
  if (!world || world.cargo.aboard || importBusy || storageBlocked) return false;
  if (event.type !== 'reset' && (world.boat.aboard || world.swimming)) return false;
  if (place) {
    const target = world.places.find(p => p.id === place);
    const radius = event.type === 'pickup' || event.type === 'unload' ? 1.15 : world.interactionRadius + .05;
    if (!target || Math.hypot(world.position.x-target.x,world.position.z-target.z)>radius) {
      toast('Dekati paket atau sisi bak sebelum melanjutkan.');
      return false;
    }
  } else if (event.type !== 'reset' && (world.region !== 'river' ||
    Math.hypot(world.position.x-cargoBay.x,world.position.z-cargoBay.z)>2.3)) return false;
  const outcome = cargoTransition(cargo,event,world.cargo);
  if (outcome.progress !== cargo) {
    cargo = outcome.progress;
    world.setCargo(cargo);
    updateMission();
    persist();
    missionToast(outcome.message);
  } else toast(outcome.message);
  return outcome.ok;
}
const cargoUI = createCargoUI({
  get:()=>cargo, world:()=>world, send:dispatchCargo, navigate, close:closePanel, clear:()=>clearInput(), toast,
  open:(title,html)=>openPanel(title,html,'W04 · M04'),
});
function refreshGreenhouse() {
  world?.setGreenhouse({ shade:heatSession.shade, vent:heatSession.vent, unlocked:heatSession.unlocked,
    temperature:heatSession.temperature, borrowed:greenhouse.borrowed, checked:greenhouse.checked });
}
function dispatchGreenhouse(event: HeatEvent, place?: PlaceId) {
  if(event.type!=='reset') {
    const target=world?.places.find(p=>p.id===place);
    if(!world||world.region!=='garden'||!target||Math.hypot(world.position.x-target.x,world.position.z-target.z)>world.interactionRadius+.05) return false;
  }
  const result=greenhouseTransition(greenhouse,event,heatSession);
  if(result.progress!==greenhouse) {
    greenhouse=result.progress;
    persist();
    updateMission();
    missionToast(result.message);
  } else toast(result.message);
  return result.ok;
}
const greenhouseUI=createGreenhouseUI({
  session:heatSession, get:()=>greenhouse, send:dispatchGreenhouse, navigate, visual:refreshGreenhouse, toast,
  open:(title,html)=>openPanel(title,html,'W02 · M03'),
  replace:(title,html)=>{$('panel-title').textContent=title;$('panel-content').innerHTML=html;},
  pose:active=>world?.setInteractionPose(active?'measure':'none'),
  garden:()=>{travel.activeMission='M14';updateMission();persist();interactAt('sari');},
});
function dispatchGarden(event: GardenEvent, place?: PlaceId) {
  if(place) {
    const target=world?.places.find(p=>p.id===place);
    if(!world||world.region!=='garden'||!target||Math.hypot(world.position.x-target.x,world.position.z-target.z)>2.65) {toast('Dekati objek di kebun terlebih dahulu.');return false;}
  }
  const result=gardenTransition(garden,event), changed=result.progress!==garden;
  garden=result.progress;if(changed)persist();refreshWorld();updateMission();missionToast(result.message);return result.ok;
}
const gardenUI=createGardenUI({get:()=>garden,open:openPanel,close:closePanel,send:dispatchGarden,navigate,pose:pose=>world?.setInteractionPose(pose),water:group=>world?.waterGarden(group)});
function dispatchRimba(event:RimbaEvent,place?:PlaceId,quiet=false) {
  if(place) {
    const target=world?.places.find(p=>p.id===place);
    if(!world||world.region!=='rimba'||!target||Math.hypot(world.position.x-target.x,world.position.z-target.z)>world.interactionRadius+.05){toast('Dekati objek di Pos Rimba terlebih dahulu.');return false;}
    if(event.type==='transfer'&&event.tool==='cart'&&!world.pushing){toast('Dorong gerobak berisi menuju objek dahulu.');return false;}
  }
  const result=rimbaTransition(rimba,event);
  if(result.progress!==rimba){rimba=result.progress;persist();world?.setRimba(rimba);if(event.type!=='travel')updateMission();}
  if(!quiet&&result.message)missionToast(result.message);return result.ok;
}
const rimbaSession=new RimbaSession(()=>rimba,e=>{dispatchRimba(e,undefined,true);});
const rimbaUI=createRimbaUI({get:()=>rimba,open:openPanel,close:closePanel,send:dispatchRimba,navigate,pushing:()=>world?.pushing??false,
  push:()=>{
    if(!world?.canPushCart()){toast('Dekati gerobak dari jalur lapang di depan bengkel.');return;}
    rimbaSession.flush();if(dispatchRimba({type:'select',tool:'cart'},'workshop')){world.setPushing(true);closePanel();toast('Gerobak terhubung. Berjalan atau pilih tujuan; Parkir tersedia di bengkel.');}
  },
  park:()=>{if(dispatchRimba({type:'settle',reason:'park'},'workshop')){world?.setPushing(false);closePanel();}},
});
function dispatchRiver(event:RiverEvent,place?:PlaceId) {
  if(place){const p=world?.places.find(p=>p.id===place);if(!world||world.region!=='river'||!p||Math.hypot(world.position.x-p.x,world.position.z-p.z)>world.interactionRadius+.05){toast('Dekati objek di tepian dahulu.');return false;}}
  const result=riverTransition(river,event);if(result.progress!==river){river=result.progress;persist();updateMission();}if(result.message)missionToast(result.message);return result.ok;
}
const riverUI=createRiverUI({get:()=>river,open:openPanel,close:closePanel,send:dispatchRiver,navigate,
  approach:(site,arrive)=>{clearInput();if(!world?.goTo(fishingPositions[site],arrive))toast('Pilih jalur tepian yang aman menuju titik pancing.');},
  lock:session=>{clearInput();world?.beginFishing(session,nextFish(river,session.site));},
  unlock:()=>{clearInput();world?.endFishing();if(world)world.paused=panel.open||!started||classPaused()||classBusy;},
});
function dispatchBuoyancy(e:BuoyancyEvent,place?:PlaceId,quiet=false){if(place){const p=world?.places.find(p=>p.id===place);if(!world||world.region!=='river'||!p||Math.hypot(world.position.x-p.x,world.position.z-p.z)>world.interactionRadius+.05){toast('Dekati objek kolam terlebih dahulu.');return false;}}const r=buoyancyTransition(buoyancy,e);if(r.progress!==buoyancy){buoyancy=r.progress;persist();updateMission();}if(!quiet)toast(r.message);return r.ok;}
const buoyancyUI=createBuoyancyUI({get:()=>buoyancy,send:dispatchBuoyancy,open:openPanel,close:closePanel,swimming:()=>world?.swimming??false,go:p=>world?.goTo(p),recover:()=>{buoyancyUI.cancel();riverUI.cancel();clearInput();world?.returnShore();toast('Kembali ke Tepian; bukti dan XP tetap ada.');},trial:t=>world?.setBuoyancyTrial(t),lock:()=>{clearInput();world?.endInteraction();if(world)world.paused=true;},unlock:()=>{clearInput();world?.endInteraction();if(world)world.paused=panel.open||!started||classPaused()||classBusy;}});
function dispatchIrrigation(e:IrrigationEvent,place?:PlaceId,quiet=false){
 if(place){const p=world?.places.find(p=>p.id===place);if(!world||world.region!=='river'||world.boat.aboard||!p||Math.hypot(world.position.x-p.x,world.position.z-p.z)>world.interactionRadius+.05){toast('Turun dan dekati objek di darat terlebih dahulu.');return false;}}
 const r=irrigationTransition(irrigation,e);if(r.progress!==irrigation){irrigation=r.progress;persist();world?.setIrrigation(irrigation);updateMission();}if(!quiet&&r.message)toast(r.message);return r.ok;
}
const irrigationUI=createIrrigationUI({get:()=>irrigation,send:dispatchIrrigation,open:openPanel,close:closePanel,navigate,
 docks:()=>world?.boat.docks??docks,region:()=>world?.region??'river',
 boat:()=>({aboard:world?.boat.aboard??false,dock:world?.boat.dock??null,enabled:world?.boat.enabled??false,near:world?world.boat.nearby(world.position):null}),
 board:()=>{buoyancyUI.cancel();irrigationUI.cancel();riverUI.cancel();clearInput();return world?.boardBoat()??false;},
 start:()=>{const selected=world?.mode!=='laptop'&&world?.running;clearInput();world?.startBoat();if(world)world.running=!!selected;},stop:()=>clearInput(),
 moor:()=>{clearInput();const d=world?.moorBoat();toast(d?'Perahu tersandar. Pilih Turun.':'Dekati tanda sandar atau pilih dermaga di Peta.');return!!d;},
 exit:()=>{clearInput();const ok=world?.exitBoat()??false;if(!ok)toast('Sandar di tanda yang sah; titik turun harus bebas penghalang.');return ok;},
 recover:()=>{buoyancyUI.cancel();irrigationUI.cancel();riverUI.cancel();clearInput();world?.recoverBoat();toast('Kembali ke dermaga wilayah ini; bukti tetap tersimpan.');},
 sail:d=>{closePanel();world?.sailTo(d);},sample:s=>world?.setFlowSampling(s),
 lock:()=>{clearInput();world?.endInteraction();world?.setInteractionPose('measure');if(world)world.paused=true;},unlock:()=>{clearInput();world?.endInteraction();if(world)world.paused=panel.open||!started||classPaused()||classBusy;},
});
function flushMarketCarry(){const distanceMm=Math.round(marketCarryMm);marketCarryMm=0;if(distanceMm>0&&market.parcel.state==='carried'){const r=marketTransition(market,{type:'carry',distanceMm});if(r.progress!==market){market=r.progress;world?.setMarket(market);persist();}}}
function dispatchMarket(e:MarketEvent,place?:PlaceId){
 const required=marketPlaceFor(market,e);if(required&&e.type!=='finish'&&(!world||place!==required||!marketNear(required,{x:world.position.x,z:world.position.z,region:world.region},world.interactionRadius+.05))){toast('Dekati stasiun pasar yang sesuai dahulu.');return false;}
 if(e.type==='checkDelivery'||e.type==='handover'){if(!world)return false;e={...e,position:{x:world.position.x,z:world.position.z,region:world.region}};}
 const r=marketTransition(market,e);if(r.progress!==market){market=r.progress;world?.setMarket(market);if(e.type==='pack')world?.setInteractionPose('none');persist();updateMission();}if(e.type!=='finish'&&e.type!=='carry')toast(r.message);return r.ok;
}
const marketUI=createMarketUI({get:()=>market,send:dispatchMarket,open:(title,html)=>openPanel(title,html,'W01 · M02'),replace:(title,html)=>{$('panel-title').textContent=title;$('panel-content').innerHTML=html;},isOpen:()=>panel.open,pose:pose=>world?.setInteractionPose(pose),visual:f=>{if(world)world.marketFraction=f;},camera:id=>world?.setMarketFocus(id),position:()=>({x:world?.position.x??0,z:world?.position.z??0,region:world?.region??'town'}),reduced:()=>world?.reducedMotion??preferences.reducedMotion,navigate});
function dispatchSpace(e:SpaceEvent,place?:PlaceId){
 if(place){const p=world?.places.find(p=>p.id===place);if(!world||world.region!=='space'||!p||Math.hypot(world.position.x-p.x,world.position.z-p.z)>world.interactionRadius+.05){toast('Dekati stasiun Antariksa dahulu.');return false;}}
 const r=spaceTransition(space,e);if(r.progress!==space){space=r.progress;persist();world?.setSpace(space);updateMission();}if(e.type!=='finish')toast(r.message);return r.ok;
}
const spaceUI=createSpaceUI({get:()=>space,send:dispatchSpace,open:(title,html)=>openPanel(title,html,'W08 · M07'),replace:(title,html)=>{$('panel-title').textContent=title;$('panel-content').innerHTML=html;},isOpen:()=>panel.open,visual:angle=>{if(world)world.spaceAngle=angle;},camera:(stage,earth)=>world?.setSpaceInstrumentView(stage,earth),presentation:(detail,guides)=>{if(world){if(world.spaceDetail!==detail)world.spaceInstrumentCamera.ready=false;world.spaceDetail=detail;world.spaceGuides={...guides};}},cameraReady:()=>world?.spaceInstrumentCamera.ready??true,navigate,home:()=>{clearInput();closePanel();world?.resetPosition();toast('Kembali ke Pos Antariksa; checkpoint sah dipertahankan.');}});
function dispatchGeopark(e:GeoEvent,place?:PlaceId){
 if(place){const p=world?.places.find(p=>p.id===place);if(!world||world.region!=='geopark'||!p||Math.hypot(world.position.x-p.x,world.position.z-p.z)>world.interactionRadius+.05){toast('Dekati stasiun Geopark dahulu.');return false;}}
 if(e.type==='arrive'){if(!world||world.region!=='geopark'||place!=='geoMuster')return false;e={...e,xMm:Math.round(world.position.x*1000),zMm:Math.round(world.position.z*1000)};}
 const r=geoTransition(geopark,e);if(r.progress!==geopark){geopark=r.progress;persist();world?.setGeopark(geopark);updateMission();}if(e.type!=='finish')toast(r.message);return r.ok;
}
const geoparkUI=createGeoUI({get:()=>geopark,send:dispatchGeopark,open:(title,html)=>openPanel(title,html,'W07 · M13'),replace:(title,html)=>{$('panel-title').textContent=title;$('panel-content').innerHTML=html;},isOpen:()=>panel.open,fraction:f=>{if(world)world.geoFraction=f;},camera:id=>{if(world)world.geoFocus=id;},navigate,home:()=>{clearInput();closePanel();world?.resetPosition();toast('Kembali ke Pos Geopark; belum menjadi bukti tiba di titik kumpul.');}});
function dispatchPontoon(e:PontoonEvent,place?:PlaceId){
 if(place){const p=world?.places.find(p=>p.id===place);if(!world||world.region!=='river'||!p||Math.hypot(world.position.x-p.x,world.position.z-p.z)>world.interactionRadius+.05){toast('Dekati stasiun ponton terlebih dahulu.');return false;}}
 const r=pontoonTransition(pontoon,e);if(r.progress!==pontoon){pontoon=r.progress;persist();world?.setPontoon(pontoon);updateMission();}if(e.type!=='finish')toast(r.message);return r.ok;
}
const pontoonUI=createPontoonUI({get:()=>pontoon,send:dispatchPontoon,open:(title,html)=>openPanel(title,html,'W04 · M16-E4'),replace:(title,html)=>{$('panel-title').textContent=title;$('panel-content').innerHTML=html;},isOpen:()=>panel.open,pose:p=>world?.setInteractionPose(p),visual:(f,z)=>{if(world){world.pontoonFraction=f;world.pontoonZ=z;}},camera:active=>{if(world)world.pontoonFocus=active;},navigate,chapter:pressureChapterLabel});
function dispatchSolid(e:SolidEvent,place?:PlaceId){
 if(place){const p=world?.places.find(p=>p.id===place);if(!world||world.region!=='rimba'||!p||Math.hypot(world.position.x-p.x,world.position.z-p.z)>world.interactionRadius+.05){toast('Dekati stasiun maket terlebih dahulu.');return false;}}
 const r=solidTransition(solid,e);if(r.progress!==solid){solid=r.progress;persist();world?.setSolid(solid);updateMission();}if(e.type!=='finish')toast(r.message);return r.ok;
}
const solidUI=createSolidUI({chapter:pressureChapterLabel,get:()=>solid,send:dispatchSolid,open:(title,html)=>openPanel(title,html,'W03 · M16-E3'),replace:(title,html)=>{$('panel-title').textContent=title;$('panel-content').innerHTML=html;},isOpen:()=>panel.open,pose:p=>world?.setInteractionPose(p),fraction:f=>{if(world)world.solidFraction=f;},camera:active=>{if(world)world.solidFocus=active;},navigate});
function dispatchHydraulic(e:HydraulicEvent,place?:PlaceId){
 if(place){const p=world?.places.find(p=>p.id===place);if(!world||world.region!=='workshop'||!p||Math.hypot(world.position.x-p.x,world.position.z-p.z)>world.interactionRadius+.05){toast('Dekati stasiun hidraulik terlebih dahulu.');return false;}}
 const r=hydraulicTransition(hydraulic,e);if(r.progress!==hydraulic){hydraulic=r.progress;persist();world?.setHydraulic(hydraulic);updateMission();}if(e.type!=='finish')toast(r.message);return r.ok;
}
const hydraulicUI=createHydraulicUI({chapter:pressureChapterLabel,get:()=>hydraulic,send:dispatchHydraulic,open:(title,html)=>openPanel(title,html,'W06 · M16-E2'),replace:(title,html)=>{$('panel-title').textContent=title;$('panel-content').innerHTML=html;},isOpen:()=>panel.open,pose:p=>world?.setInteractionPose(p),fraction:f=>{if(world)world.hydraulicFraction=f;},camera:active=>{if(world)world.hydraulicFocus=active;},navigate});
function dispatchWorkshop(e:WorkshopEvent,place?:PlaceId){
 if(place){const p=world?.places.find(p=>p.id===place);if(!world||world.region!=='workshop'||!p||Math.hypot(world.position.x-p.x,world.position.z-p.z)>world.interactionRadius+.05){toast('Dekati objek di Bengkel terlebih dahulu.');return false;}}
 const r=workshopTransition(workshop,e);if(r.progress!==workshop){workshop=r.progress;persist();world?.setWorkshop(workshop);updateMission();}toast(r.message);return r.ok;
}
const workshopUI=createWorkshopUI({get:()=>workshop,send:dispatchWorkshop,open:openPanel,pose:p=>world?.setInteractionPose(p),chapter:chapterLabel});
function dispatchElectromagnet(e:MagnetEvent,place?:PlaceId,quiet=false){
 if(place){const p=world?.places.find(p=>p.id===place);if(!world||world.region!=='workshop'||!p||Math.hypot(world.position.x-p.x,world.position.z-p.z)>world.interactionRadius+.05){toast('Dekati stasiun elektromagnet dahulu.');return false;}}
 const r=electromagnetTransition(electromagnet,e);if(r.progress!==electromagnet){electromagnet=r.progress;persist();world?.setElectromagnet(electromagnet);updateMission();}if(!quiet)toast(r.message);return r.ok;
}
const electromagnetUI=createElectromagnetUI({get:()=>electromagnet,send:dispatchElectromagnet,open:(title,html)=>openPanel(title,html,'W06 · M17-E2'),replace:(title,html)=>{$('panel-title').textContent=title;$('panel-content').innerHTML=html;},pose:p=>world?.setInteractionPose(p),isOpen:()=>panel.open,fraction:f=>{if(world)world.electromagnetFraction=f;},camera:active=>{if(world)world.electromagnetCamera=active;},chapter:chapterLabel});
function dispatchEnergy(e:EnergyEvent,place?:PlaceId){
 if(place){const p=world?.places.find(p=>p.id===place);if(!world||world.region!=='workshop'||!p||Math.hypot(world.position.x-p.x,world.position.z-p.z)>world.interactionRadius+.05){toast('Dekati stasiun energi dahulu.');return false;}}
 const r=energyTransition(energy,e);if(r.progress!==energy){energy=r.progress;persist();world?.setEnergy(energy);updateMission();}toast(r.message);return r.ok;
}
const energyUI=createEnergyUI({get:()=>energy,send:dispatchEnergy,open:(title,html)=>openPanel(title,html,'W06 · M17-E3'),replace:(title,html)=>{$('panel-title').textContent=title;$('panel-content').innerHTML=html;},isOpen:()=>panel.open,pose:p=>world?.setInteractionPose(p),fraction:f=>{if(world)world.energyFraction=f;},camera:k=>{if(world)world.energyFocus=k;},chapter:chapterLabel});
function dispatchCoastal(e:CoastalEvent,place?:PlaceId){
 if(place){const p=world?.places.find(p=>p.id===place);if(!world||world.region!=='coast'||world.boat.aboard||!p||Math.hypot(world.position.x-p.x,world.position.z-p.z)>world.interactionRadius+.05){toast('Turun dari perahu dan dekati objek Pesisir terlebih dahulu.');return false;}}
 const result=coastalTransition(coastal,e);if(result.progress!==coastal){coastal=result.progress;persist();world?.setCoastal(coastal);updateMission();}missionToast(result.message);return result.ok;
}
const coastalUI=createCoastalUI({get:()=>coastal,send:dispatchCoastal,open:openPanel,close:closePanel,navigate,focus:id=>{if(world)world.coastalFocus=id;},boat:()=>({aboard:world?.boat.aboard??false,dock:world?.boat.dock??null}),board:()=>{clearInput();return world?.boardBoat()??false;},recover:()=>{coastalUI.cancel();clearInput();world?.recoverBoat();toast('Kembali ke Dermaga Pantai. Bukti tetap tersimpan.');}});
function dispatchPressure(e:PressureEvent,place?:PlaceId){
 if(place){const p=world?.places.find(p=>p.id===place);if(!world||world.region!=='coast'||world.boat.aboard||world.rov.active||!p||Math.hypot(world.position.x-p.x,world.position.z-p.z)>world.interactionRadius+.05){toast('Dekati stasiun tekanan di darat dahulu.');return false;}}
 if(e.type==='startRead'){if(!world?.rov.ready(e.point)||JSON.stringify(e.snapshot)!==JSON.stringify(world.rovSnapshot())){toast('Sensor belum stabil pada stasiun.');return false;}}
 const result=pressureTransition(pressure,e);if(result.progress!==pressure){pressure=result.progress;persist();world?.setPressureChecked(pressure.sensorChecked);updateMission();}if(!['practice','finishRead'].includes(e.type))missionToast(result.message);return result.ok;
}
function returnRov(reason:'command'|'home'='command'){pressureUI.cancel();clearInput();world?.recoverRov();if(pressure.deployed)dispatchPressure({type:'return',reason});if(world)world.paused=panel.open||!started||classPaused()||classBusy;}
const pressureUI=createPressureUI({chapter:pressureChapterLabel,get:()=>pressure,send:dispatchPressure,open:openPanel,close:closePanel,isOpen:()=>panel.open,navigate,robot:()=>world?.rov??null,launch:()=>{const p=world?.places.find(p=>p.id==='rovControl');if(!world||world.region!=='coast'||!p||Math.hypot(world.position.x-p.x,world.position.z-p.z)>world.interactionRadius+.05){toast('Dekati Pos kendali ROV terlebih dahulu.');return false;}clearInput();if(!dispatchPressure({type:'launch'},'rovControl'))return false;world.position.set(p.x,0,p.z+1.4);return world.launchRov();},recover:()=>returnRov(),go:id=>{clearInput();return world?.rov.navigate(id)??false;},stabilize:id=>{clearInput();return world?.rov.stabilize(id)??false;},depth:delta=>world?.rovDepth(delta),stop:()=>clearInput(),lock:active=>{clearInput();if(world)world.paused=active||panel.open||!started;},snapshot:()=>world?.rovSnapshot()??{xMm:0,zMm:0,depthMm:0,pressurePa:0}});
function saveCosmeticChange(action:'buy'|'wear',value:Appearance|string,priceVersion=1):Promise<void>{
 const operation=saveChain.then(async()=>{
  if(storageBlocked||importBusy||classroom||classBusy)throw Error('Penyimpanan belum tersedia. Perubahan belum diterapkan.');
  try{
   const next=action==='wear'?validateOwnedAppearance(value,economy?.owned??[]):appearance;
   const result=await saveGame({...currentGame(),appearance:next},action==='buy'?{purchase:{itemId:value as string,priceVersion}}:{});
   economy=result.economy;saveRevision=result.saveRevision;walletUI.commit(economy,result.coinGrants);
   if(action==='wear'){appearance=next;world?.setPlayerAppearance(appearance);}
   document.body.dataset.saveState='committed';saveLabel('● Penampilan dan dompet tersimpan');
  }catch(e){if(e instanceof CosmeticPurchaseError)throw e;storageError(e,false);if(e instanceof SaveConflict)throw e;throw Error('Penyimpanan gagal. Saldo, barang dan penampilan belum berubah. Tutup toko lalu muat ulang data tersimpan.');}
 });
 saveChain=operation.catch(()=>{});return operation;
}
const cosmeticStudio={
 get:()=>appearance,
 lock:()=>{openPanel('Penampilan','');closePanel();clearInput();if(world)world.paused=true;},
 unlock:()=>{clearInput();if(world){world.endInteraction();world.paused=!started||storageBlocked||classPaused()||classBusy;}},
 preview:(a:Appearance,stage:HTMLElement)=>world?.showWardrobe(a,stage),rotate:(a:number)=>world?.rotateWardrobe(a),end:()=>world?.closeWardrobe(),
 apply:(a:Appearance)=>saveCosmeticChange('wear',a),
};
const wardrobeUI=createWardrobeUI({...cosmeticStudio,owned:()=>economy?.owned??[]});
const shopUI=createCosmeticShopUI({...cosmeticStudio,wallet:()=>economy,allowed:()=>!!world&&world.region==='town'&&insideShop(world.position)&&!storageBlocked,
 buy:(id,version)=>saveCosmeticChange('buy',id,version),
});
function setZoom(distance:CameraDistance,store=true){
  preferences.cameraDistance=distance;
  if(world){world.cameraDistance=distance;world.refreshView();}
  $('zoom-value').textContent=zoomLabels[distance];
  $<HTMLButtonElement>('zoom-out').disabled=distance==='panorama';
  $<HTMLButtonElement>('zoom-in').disabled=distance==='near';
  if(store&&!savePreferences(preferences))toast('Zoom hanya tersimpan di tab ini.');
}
function zoomBy(direction:1|-1){
  if(!world?.canZoom||world.paused||panel.open||!started)return;
  const next=stepCamera(preferences.cameraDistance,direction);
  if(next!==preferences.cameraDistance)setZoom(next);
}
$('zoom-out').onclick=()=>zoomBy(1);
$('zoom-in').onclick=()=>zoomBy(-1);
$('zoom-normal').onclick=()=>{if(world?.canZoom&&!world.paused)setZoom('normal');};
function settings() {
  if (classBusy) return;
  if (classroom) { void classroomUI.menu(); return; }
  world?.endInteraction();
  openPanel('Atur petualanganmu', `<div class="form-grid"><label>Kontrol<select id="settings-mode"><option value="laptop">Laptop · WASD / panah + mouse</option><option value="hp">HP · analog + seret kamera</option><option value="ifp">IFP · satu sentuhan, tombol besar</option></select></label><label class="check-label"><input type="checkbox" id="music-on" ${preferences.music?'checked':''}> Musik jelajah</label><label class="check-label"><input type="checkbox" id="effects-on" ${preferences.effects?'checked':''}> Efek suara</label><fieldset class="view-options"><legend>Tampilan dunia 3D</legend>
    <label>Resolusi<select id="resolution-mode">
      <option value="auto">Otomatis · adaptif</option><option value="hd">HD · detail tinggi</option><option value="economy">Hemat · resolusi rendah</option>
    </select></label>
    <small id="resolution-info" role="status"></small>
    <label>Jarak kamera<select id="camera-distance"><option value="near">Dekat · 1,25×</option><option value="normal">Normal · 1×</option><option value="far">Jauh · 0,8×</option><option value="wide">Luas · 0,6×</option><option value="panorama">Panorama · 0,45×</option></select></label>
    <small>Di HP, ketuk − atau rapatkan dua jari untuk melihat lebih luas. Ketuk angka untuk kembali ke 1×. Di laptop, gunakan roda mouse.</small>
    </fieldset>
    <label>Tempo pertarungan 3D<select id="combat-tempo">
      <option value="relaxed">Santai · lebih banyak waktu</option>
      <option value="normal">Standar · waktu biasa</option>
      <option value="challenge">Tantangan · waktu 20% lebih singkat</option>
    </select></label>
    <small id="tempo-note">Mengatur waktu peringatan dan balasan di patroli, A01 dan A03. Hadiah tetap sama.</small>
    <label class="check-label"><input id="reduced-motion" type="checkbox" ${world?.reducedMotion ? 'checked' : ''}> Kurangi gerakan kamera & animasi</label><label class="check-label"><input id="low-quality" type="checkbox" ${preferences.lowQuality ? 'checked' : ''}> Efek ringan · kurangi bayangan dan aktivitas latar</label><label class="check-label"><input id="battery-saver" type="checkbox" ${preferences.batterySaver?'checked':''}> Hemat baterai · batasi hingga 30 FPS saat menjelajah</label></div>${world?climatePanel:''}<div class="controls-reference"><h3>Petunjuk kontrol</h3><p>M02 pasar: pilih M02, temui Pak Wira, baca dua sumber, amati perubahan wujud, ukur massa/volume dan uji wadah. Mode langkah tersedia. Kemas satu paket, berjalan ke Bu Nara, Periksa hasil 20 menit virtual lalu Serahkan. Lama berjalan tidak mengurangi es.</p><p>W08: Observatorium → persiapan → pintu kendaraan → Mulai Perjalanan → docking → Keluar. Lemari menyediakan perlengkapan gratis. Airlock memakai dua pintu terkunci. Di luar: WASD/analog horizontal, Space naik 1 m, Q turun 1 m, Berhenti dan tujuan bantu; Shift tidak berlari. Kembali ke Airlock tersedia. Ini simulasi dengan stabilisasi aktif, bukan prosedur spacewalk nyata. M07: Pada setiap stasiun: prediksi, Buka alat, Jalankan/Jeda atau Langkah, Amati, Catat. Empat posisi dan gerak satu putaran diperlukan untuk revolusi. Fase Bulan memiliki pandangan posisi dan pandangan dari Bumi. Tab/panah/Enter atau sentuhan dapat dipakai. Kembali ke Pos Antariksa tidak menghapus checkpoint.</p><p>W07: terminal Bengkel menuju Geopark; panel memakai tombol/daftar (Tab, panah, Enter). Model: prediksi, Jalankan, Amati, pilih gejala, Catat. Latihan jalur dimulai setelah guncangan simulasi berhenti; periksa peta dan penanda, tempuh B lalu konfirmasi posisi. Kembali ke Pos Geopark tersedia.</p><p>WASD bergerak · Shift berlari (tahan kiri atau kanan) · Panah: bergerak · E: interaksi · J: jurnal · I: tas · M: peta · R: pulihkan kamera · Esc: jeda/tutup.</p><p>HP: pilih Jalan/Lari, lalu gunakan analog kiri dan seret kamera di kanan bersamaan. IFP: pilih Jalan/Lari, lalu ketuk tujuan atau pilih lokasi di Peta. Ketuk Berhenti untuk membatalkan perjalanan. Kolam: masuk/keluar melalui ramp; WASD/analog atau tujuan sentuh untuk berenang. Kembali ke Tepian tersedia. Perahu W04/W05: Naik di dermaga, Mulai bergerak, WASD/analog atau tujuan air/Peta; Shift atau Pelan/Jelajah; Berhenti, Sandar, lalu Turun. Kembali ke dermaga memulihkan posisi tanpa menghapus bukti. ROV M16-E1: karakter tetap di pos; WASD/analog horizontal, Space naik target 1 m, Q turun 1 m. Tombol kedalaman dan tujuan tersedia untuk HP/IFP; Stabilkan, baca, lalu Catat. Space/Q tidak dipakai di darat. W05 menyelam: Peta → Persiapan menyelam, lemari gratis, tangga masuk. WASD/analog, Space naik 1 m, Q turun 1 m; tombol dan tujuan bantu tersedia. Batas 6 m pusat tubuh. Kembali ke Dermaga, keluar lewat tangga dan lepas perlengkapan sebelum ROV/perahu. Ini simulasi, bukan prosedur selam nyata. W05: Berangkat ke Pesisir dari dermaga W04; amati organisme, susun panah makanan menuju pemakan, lalu tinjau kasus. S16 memakai jendela dan lokasi bukti semula; eksplorasi selam di teluk latihan terpisah tidak menambah bukti S16. W04: pilih Mulai memancing, tunggu indikator Tarik, amati ciri, lalu Catat dan lepaskan. Tombol dapat dipakai dengan Tab dan Enter; tidak ada batas waktu reaksi. Membuka menu membatalkan proses yang belum disahkan. W04 M16-E4: neraca dan ponton memakai pilihan kondisi/modul; Jalankan, Amati, Catat, Parkir. Penarik virtual mengirim dari darat; Berhenti, Kembali, Bongkar dan Pulihkan tersedia. W03 M16-E3: ukur penopang, pilih luas kontak, pasang, prediksi, letakkan beban, Amati, Catat, angkat dan siapkan ulang media. Jalur 30 cm hanya pada maket. Pulihkan Maket tersedia. W06 M16-E2: pilih modul saat platform awal; prediksi, uji, amati, Catat, Kembalikan. Tombol dan daftar dapat dipakai dengan Tab/panah/Enter; Pulihkan Alat menjaga bukti. W06 M17-E2: terminal atau daftar pasangan untuk merakit; tujuan derek tetap, Turunkan, Magnet ON/OFF, Angkat, Berhenti, dan Pulihkan Derek. Di Pos Rimba, pilih Dorong di Bengkel; Parkir tersedia di bengkel dan melalui Tas.</p></div><div class="settings-actions"><button class="secondary" id="class-settings">Mode Kelas</button><button class="secondary" id="class-restoration">Paket awal M20</button><button class="secondary" id="class-scenarios">Pratinjau skenario kelas</button><button class="secondary" id="wallet-open">Dompet · riwayat koin</button><button class="secondary" id="appearance-open">Penampilan · buka lemari</button><a class="secondary" href="./character.html" id="character-gallery-link">Galeri karakter · gerakan dan tiga sisi</a><button class="secondary" id="home">Kembali ke Pos</button><button class="secondary" id="fullscreen-button">Layar penuh</button><button class="secondary" id="export">Ekspor cadangan</button><button class="secondary" id="import">Impor cadangan</button><input type="file" id="import-file" accept="application/json,.json" hidden><button class="danger" id="reset-progress">Ulangi penyelidikan M01</button><button class="danger" id="reset-garden">Ulangi Percobaan M14</button><button class="danger" id="reset-rimba">Ulangi Latihan Pos Rimba</button><button class="danger" id="reset-river">Ulangi pengamatan S13</button><button class="danger" id="reset-buoyancy">Ulangi S14</button><button class="danger" id="reset-irrigation">Ulangi penyelidikan S15</button><button class="danger" id="reset-workshop">Ulangi episode M17-E1</button><button class="danger" id="reset-cargo">Ulangi Kiriman M04</button><button class="danger" id="reset-greenhouse">Ulangi Rumah Semai M03</button><button class="danger" id="reset-market">Ulangi M02 Persediaan Es Pasar</button><button class="danger" id="reset-space">Ulangi M07 Observatorium</button><button class="danger" id="reset-geopark">Ulangi M13 Geopark</button><button class="danger" id="reset-pontoon">Ulangi M16-E4</button><button class="danger" id="reset-solid">Ulangi M16-E3</button><button class="danger" id="reset-hydraulic">Ulangi M16-E2</button><button class="danger" id="reset-pressure">Ulangi M16-E1</button><button class="danger" id="reset-coastal">Ulangi S16</button><button class="danger" id="reset-energy">Ulangi episode M17-E3</button><button class="danger" id="reset-electromagnet">Ulangi episode M17-E2</button></div><p id="settings-feedback" class="feedback" role="status"></p><p class="model-note">Progres tersimpan di IndexedDB pada alamat browser ini. Cadangkan sebelum membersihkan data atau berpindah alamat LAN. Posisi kembali ke pos saat dimuat ulang. Pengumpulan hasil tersedia melalui Mode Kelas LAN pada peluncur.</p>`, 'AKSESIBILITAS & PENYIMPANAN LOKAL');
  if(world){
    world.staticMenu=true;
    $('combat-tempo').closest('label')!.before(performancePanel(world));
  }
  if(world)bindClimate($('panel'),world.climate,()=>world?.refreshView());
  $<HTMLSelectElement>('settings-mode').value = world?.mode ?? modeSelect.value;
  $('settings-mode').onchange = e => setMode((e.target as HTMLSelectElement).value as InputMode);
  $<HTMLInputElement>('music-on').onchange=e=>{preferences.music=(e.target as HTMLInputElement).checked;fieldAudio.play(preferences.music&&started);storePreferences();};
  $<HTMLInputElement>('effects-on').onchange=e=>{preferences.effects=(e.target as HTMLInputElement).checked;fieldAudio.cue(preferences.effects);storePreferences();};
  $<HTMLSelectElement>('camera-distance').value = world?.cameraDistance ?? preferences.cameraDistance;
  const storePreferences = () => {
    if (!savePreferences(preferences)) $('settings-feedback').textContent = 'Preferensi hanya berlaku pada tab ini karena penyimpanan pengaturan tidak tersedia. Progres misi tetap terpisah.';
  };
  const resolution=$<HTMLSelectElement>('resolution-mode');
  resolution.value=preferences.resolution;
  function resolutionInfo(){
    const canvas=$<HTMLCanvasElement>('world');
    const note={auto:'Menyesuaikan beban perangkat.',hd:'Gambar lebih tajam. Baterai bisa lebih cepat habis.',economy:'Beban grafis lebih rendah.'}[preferences.resolution];
    $('resolution-info').textContent=canvas.width+' × '+canvas.height+' piksel · '+note;
  }
  resolutionInfo();
  const observer=new ResizeObserver(()=>{
    if(!resolution.isConnected||!panel.open)observer.disconnect();
    else resolutionInfo();
  });
  observer.observe(resolution);
  resolution.onchange=()=>{
    preferences.resolution=resolution.value as ResolutionMode;
    world?.setResolution(preferences.resolution);resolutionInfo();storePreferences();
  };
  $('camera-distance').onchange = e => {
    setZoom((e.target as HTMLSelectElement).value as CameraDistance,false);storePreferences();
  };
  const tempo=$<HTMLSelectElement>('combat-tempo');
  tempo.value=preferences.combatTempo;
  tempo.onchange=()=>{
    preferences.combatTempo=tempo.value as typeof preferences.combatTempo;
    if(world)world.combatTempo=preferences.combatTempo;
    storePreferences();
  };
  $('reduced-motion').onchange = e => {
    preferences.reducedMotion = (e.target as HTMLInputElement).checked;
    if (world) world.reducedMotion = preferences.reducedMotion; storePreferences();
  };
  $('battery-saver').onchange = e => {
    preferences.batterySaver=(e.target as HTMLInputElement).checked;
    if(world){world.batterySaver=preferences.batterySaver;world.frames.reset();}
    storePreferences();
  };
  $('low-quality').onchange = e => {
    preferences.lowQuality = (e.target as HTMLInputElement).checked;
    world?.setLowQuality(preferences.lowQuality);resolutionInfo();storePreferences();
  };
  $('class-settings').onclick=()=>void classroomUI.menu();
  $('class-restoration').onclick=()=>{activateRestoration();restorationUI.classPack();};
  $('class-scenarios').onclick=environmentUI.menu;
  $('wallet-open').onclick=()=>walletUI.show();
  $('appearance-open').onclick=()=>{closePanel();wardrobeUI.open();};
  $('home').onclick = () => {greenhouseUI.recover();flushMarketCarry();market=settleMarket(market);world?.setMarket(market);persist();pontoonUI.pause();solidUI.pause();hydraulicUI.pause();returnRov('home'); energy=settleEnergy(energy);persist();world?.setEnergy(energy); if(world?.region==='workshop')dispatchElectromagnet({type:'recover'},undefined,true); if(world?.region==='rimba')rimbaSession.settle('home'); world?.resetPosition(); world?.setCargo(cargo); closePanel(); toast('Kembali ke Pos. Seluruh bukti misi tetap tersimpan.'); };
  $('fullscreen-button').onclick = fullscreen;
  $('export').onclick = async () => {
    await saveChain;if(importBusy)return;if(!economy){$('settings-feedback').textContent='Data belum dapat dibaca. Cadangan kosong tidak dibuat; data lama tetap disimpan.';return;}
    const url = URL.createObjectURL(new Blob([JSON.stringify(makeBackup(currentGame()), null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `jelajah-sains-cadangan-v${BACKUP_VERSION}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('settings-feedback').textContent = `Cadangan v${BACKUP_VERSION} dibuat, termasuk checkpoint arena, XP Ekspedisi, modul, kemampuan, pohon kemampuan, catatan jelajah bebas, S01–S12, S17–S24, M20, simulasi lingkungan, profil, dompet dan penampilan. Simpan berkas di tempat yang aman.`;
  };
  $('import').onclick = () => $<HTMLInputElement>('import-file').click();
  async function applyImport(raw:unknown,replaceProfile=false){
   if(importBusy)return;importBusy=true;
   try{
    await saveChain;if(storageBlocked)throw new Error('Selesaikan konflik/galat penyimpanan dahulu. Cadangan belum diterapkan.');
    const imported=importBackup(raw,currentGame(),{replaceProfile});
    // Cancel only transient work in the candidate before validation/commit.
    const g=imported.game;g.M17E2=settleElectromagnet(g.M17E2);g.M17E3=settleEnergy(g.M17E3);g.M16E1=settlePressure(g.M16E1);g.M16E2=settleHydraulic(g.M16E2);g.M16E3=settleSolid(g.M16E3);g.M16E4=settlePontoon(g.M16E4);g.M13=settleGeo(g.M13);g.M07=settleSpace(g.M07);g.M02=settleMarket(g.M02);g.Rimba=rimbaTransition(g.Rimba,{type:'settle',reason:'reload'}).progress;
    const result=await saveGame({...g,saveRevision},{importing:true,replaceProfile});
    world?.recoverDive();world?.recoverExpedition();world?.recoverRov();world?.recoverBoat();if(world?.swimming)world.returnShore();
    economy=result.economy;saveRevision=result.saveRevision;walletUI.commit(economy,result.coinGrants,true);
    applyRuntimeGame(g);world?.recoverCargo();greenhouseUI.recover();clearInput();
    world?.setRimba(rimba);world?.setRegion(travel.region);refreshWorld();updateRegionUI();updateMission();saveLabel('● Tersimpan · cadangan dan dompet');
      $('settings-feedback').textContent = (imported.scope==='M01'?'Cadangan valid dimuat: hanya M01 versi 1. M14, Pos Rimba, dan wilayah saat ini tetap dipertahankan. S13 juga tetap tersimpan.':imported.scope==='both'?'Cadangan valid dimuat: M01 dan M14 versi 2. Pos Rimba tetap dipertahankan. S13 juga tetap tersimpan.':imported.scope==='three'?'Cadangan valid dimuat: M01, M14, Pos Rimba, dan wilayah versi 3 dipulihkan. S13 tetap tersimpan.':imported.scope==='four'?'Cadangan valid dimuat: M01, M14, Pos Rimba, S13, dan wilayah versi 4 dipulihkan.':imported.scope==='five'?'Cadangan valid dimuat: M01, M14, Pos Rimba, S13, S14, dan wilayah versi 5 dipulihkan.':imported.scope==='six'?'Cadangan valid dimuat: enam misi lama versi 6; M17-E1 tetap dipertahankan.':imported.scope==='seven'?'Cadangan valid dimuat: tujuh misi/episode versi 7; M17-E2 tetap dipertahankan.':imported.scope==='eight'?'Cadangan valid dimuat: delapan misi versi 8; M17-E3 tetap dipertahankan.':imported.scope==='nine'?'Cadangan valid versi 9 dimuat. S16 yang tidak tercakup tetap dipertahankan.':imported.scope==='ten'?'Cadangan valid versi 10 dimuat. M16-E1 dan M16-E2 yang tidak tercakup tetap dipertahankan.':imported.scope==='eleven'?'Cadangan valid versi 11 dimuat. M16-E2 dan M16-E3 yang tidak tercakup tetap dipertahankan.':imported.scope==='sixteen'?'Cadangan valid versi 16 dimuat. M02 yang tidak tercakup tetap dipertahankan.':imported.scope==='fifteen'?'Cadangan valid versi 15 dimuat. M07 yang tidak tercakup tetap dipertahankan.':imported.scope==='fourteen'?'Cadangan valid versi 14 dimuat. M13 yang tidak tercakup tetap dipertahankan.':imported.scope==='thirteen'?'Cadangan valid versi 13 dimuat. M16-E4 yang tidak tercakup tetap dipertahankan.':imported.scope==='twelve'?'Cadangan valid versi 12 dimuat. M16-E3 yang tidak tercakup tetap dipertahankan.':'Cadangan valid dimuat: M01, M14, Pos Rimba, S13, S14, S15, M17-E1, M17-E2, M17-E3, S16, M16-E1, M16-E2, M16-E3, M16-E4, M13, M07, M02, dan wilayah dipulihkan. Hadiah pertama tidak digandakan.')+(imported.scope!=='all'?' M17-E1, M17-E2, M17-E3, S16, M16-E1, M16-E2, M16-E3, M16-E4, M13, M07, M02, dan misi lain yang tidak tercakup tetap dipertahankan.':'');
      $('settings-feedback').textContent+=' Cadangan v40 menyertakan koleksi habitat dan kegiatan bebas. Cadangan v39 memuat S22–S24. Impor v1–v38 mempertahankan latihan tersebut pada profil yang sama. Cadangan v38 memuat S17–S21. Impor v1–v37 mempertahankan latihan tersebut pada profil yang sama. Cadangan v37 memuat S07–S12. Impor v1–v36 mempertahankan latihan tersebut pada profil yang sama. Cadangan v36 memuat S01–S06. Impor v1–v35 mempertahankan latihan pada profil yang sama. Cadangan v35 memuat M20. Impor v1–v34 mempertahankan proyek profil yang sama. Cadangan v34 memuat simulasi lingkungan. Impor v1–v33 mempertahankan percobaan profil yang sama. Cadangan v33 memuat M19. Impor v1–v32 mempertahankan M19 profil yang sama. Cadangan v32 memuat M18. Impor v1–v31 mempertahankan M18 profil yang sama. Cadangan v31 memuat M15. Impor v1–v30 mempertahankan M15 profil yang sama. Cadangan v30 memuat M12. Impor v1–v29 mempertahankan M12 profil yang sama. Cadangan v29 memuat M11. Impor v1–v28 mempertahankan M11 profil yang sama. Cadangan v28 memuat M10. Impor v1–v27 mempertahankan M10 profil yang sama. Cadangan v27 memuat M09. Impor v1–v26 mempertahankan M09 profil yang sama. Cadangan v26 memuat M08. Impor v1–v25 mempertahankan M08 profil yang sama. Cadangan v25 memuat M06. Impor v1–v24 mempertahankan M06 profil yang sama. Cadangan v24 memuat album enam pengamatan. Cadangan v23 memulihkan bukti M05 lama dan v1–v22 mempertahankan album profil yang sama. Cadangan v22 memuat M04. Versi v1–v21 mempertahankan M04 jika profil tetap sama. Cadangan v21 memuat M03; v1–v20 mempertahankan M03 jika profil tetap sama. V20 memuat pembelian, kepemilikan, profil dan dompet; v19 memuat hadiah koin; v18 memuat penampilan; cadangan lama mempertahankan penampilan saat ini. ID yang tidak dikenal memakai pilihan aman.';
    $('settings-feedback').append(document.createTextNode(' Dompet direkonsiliasi berdasarkan riwayat transaksi; saldo tidak dijumlahkan.'));
   }catch(error){
    if(error instanceof ProfileReplacementRequired){
     const feedback=$('settings-feedback'),text=document.createElement('p');text.textContent=error.message;
     const confirm=document.createElement('button');confirm.id='confirm-profile-restore';confirm.textContent='Pulihkan profil dan dompet dari cadangan';confirm.onclick=()=>void applyImport(raw,true);
     const cancel=document.createElement('button');cancel.id='cancel-profile-restore';cancel.textContent='Batal · pertahankan profil saat ini';cancel.onclick=()=>feedback.textContent='Pemulihan dibatalkan. Profil, progres dan dompet tetap utuh.';feedback.replaceChildren(text,confirm,cancel);
    }else{ $('settings-feedback').textContent=error instanceof Error?error.message:'Cadangan tidak dapat dibaca.';if(error instanceof SaveConflict)storageError(error); }
   }finally{importBusy=false;}
  }
  $('import-file').onchange=async e=>{
   const input=e.target as HTMLInputElement,file=input.files?.[0];if(!file)return;
   try{if(file.size>5_000_000)throw Error('Cadangan terlalu besar (maksimum 5 MB).');await applyImport(JSON.parse(await file.text()));}
   catch(error){$('settings-feedback').textContent=error instanceof Error?error.message:'Cadangan tidak dapat dibaca.';}
   input.value='';
  };
  $('character-gallery-link').onclick=async e=>{e.preventDefault();await saveChain;location.assign('./character.html'+location.search);};
  $('reset-cargo').onclick=()=>{
    openPanel('Ulangi Kiriman M04?', '<p>Latihan dan bukti M04 akan dikosongkan. Hadiah pertama, pembelian, penampilan dan misi lain tetap tersimpan.</p><button class="danger" id="confirm-cargo-reset">Ya, ulangi M04</button>');
    $('confirm-cargo-reset').onclick=()=>{world?.recoverCargo();dispatchCargo({type:'reset'});closePanel();};
  };
  $('reset-greenhouse').onclick=()=>{
    openPanel('Ulangi Rumah Semai M03?', '<p>Pengukuran dan catatan M03 akan dikosongkan. Hadiah pertama, pembelian, penampilan, serta M14 tetap tersimpan.</p><button class="danger" id="confirm-greenhouse-reset">Ya, ulangi M03</button>');
    $('confirm-greenhouse-reset').onclick=()=>{dispatchGreenhouse({type:'reset'});greenhouseUI.recover();closePanel();};
  };
  $('reset-market').onclick=()=>{openPanel('Ulangi Persediaan Es Pasar?', '<p>Hanya M02 diulang. Paket kembali ke kios. Riwayat hadiah pertama dan misi lain tetap ada.</p><button class="danger" id="confirm-market-reset">Ya, ulangi M02</button>');$('confirm-market-reset').onclick=()=>{marketCarryMm=0;dispatchMarket({type:'reset'});closePanel();};};
  $('reset-space').onclick=()=>{openPanel('Ulangi Catatan dari Observatorium?', '<p>Hanya M07 diulang. Hadiah pertama, M16/M17 dan misi lain tetap tersimpan.</p><button class="danger" id="confirm-space-reset">Ya, ulangi M07</button>');$('confirm-space-reset').onclick=()=>{dispatchSpace({type:'reset'});closePanel();};};
  $('reset-geopark').onclick=()=>{openPanel('Ulangi Pesan dari Geopark?', '<p>Hanya M13 diulang; hadiah pertama dan misi lain tetap tersimpan.</p><button class="danger" id="confirm-geopark-reset">Ya, ulangi M13</button>');$('confirm-geopark-reset').onclick=()=>{dispatchGeopark({type:'reset'});closePanel();};};
  $('reset-pontoon').onclick=()=>{openPanel('Ulangi Ponton M16-E4?', '<p>Hanya episode ini diulang. Hadiah pertama dan misi lain tetap; bab M16 kembali belum tuntas sampai keempat episode selesai.</p><button class="danger" id="confirm-pontoon-reset">Ya, ulangi M16-E4</button>');$('confirm-pontoon-reset').onclick=()=>{dispatchPontoon({type:'reset'});closePanel();};};
  $('reset-solid').onclick=()=>{openPanel('Ulangi Pijakan Aman M16-E3?', '<p>Hanya episode ini diulang. Hadiah pertama dan misi lain tetap ada.</p><button class="danger" id="confirm-solid-reset">Ya, ulangi M16-E3</button>');$('confirm-solid-reset').onclick=()=>{dispatchSolid({type:'reset'});closePanel();};};
  $('reset-hydraulic').onclick=()=>{openPanel('Ulangi Lift Hidraulik M16-E2?', '<p>Hanya M16-E2 diulang. Bukti hadiah pertama dan misi lain tetap tersimpan.</p><button class="danger" id="confirm-hydraulic-reset">Ya, ulangi M16-E2</button>');$('confirm-hydraulic-reset').onclick=()=>{dispatchHydraulic({type:'reset'});closePanel();};};
  $('reset-pressure').onclick=()=>{openPanel('Ulangi Ekspedisi Tekanan M16-E1?', '<p>Hanya episode ini diulang. Misi lain dan hadiah pertama tetap ada.</p><button class="danger" id="confirm-pressure-reset">Ya, ulangi M16-E1</button>');$('confirm-pressure-reset').onclick=()=>{returnRov('home');dispatchPressure({type:'reset'});closePanel();};};
  $('reset-coastal').onclick=()=>{openPanel('Ulangi Jaring Kehidupan Pesisir?', '<p>Hanya S16 diulang; misi lain dan hadiah pertama tetap ada.</p><button class="danger" id="confirm-coastal-reset">Ya, ulangi S16</button>');$('confirm-coastal-reset').onclick=()=>{dispatchCoastal({type:'reset'});closePanel();};};
  $('reset-energy').onclick=()=>{openPanel('Ulangi episode M17-E3?', '<p>Hanya M17-E3 diulang. Hadiah pertama dan episode lain tetap ada; status bab dihitung kembali.</p><button class="danger" id="confirm-energy-reset">Ya, ulangi M17-E3</button>');$('confirm-energy-reset').onclick=()=>{dispatchEnergy({type:'reset'});closePanel();};};
  $('reset-electromagnet').onclick=()=>{openPanel('Ulangi episode M17-E2?', '<p>Hanya episode elektromagnet diulang. Bukti hadiah pertama dan semua misi lain tetap ada.</p><button class="danger" id="confirm-electromagnet-reset">Ya, ulangi M17-E2</button>');$('confirm-electromagnet-reset').onclick=()=>{dispatchElectromagnet({type:'reset'});closePanel();};};
  $('reset-workshop').onclick=()=>{openPanel('Ulangi episode M17-E1?', '<p>Hanya episode rangkaian diulang. Misi lain dan hadiah pertama tetap tersimpan.</p><button class="danger" id="confirm-workshop-reset">Ya, ulangi M17-E1</button>');$('confirm-workshop-reset').onclick=()=>{dispatchWorkshop({type:'reset'});if(world?.region==='workshop')world.resetPosition();closePanel();};};
  $('reset-buoyancy').onclick=()=>{openPanel('Ulangi S14?', '<p>Hanya S14 diulang; misi lain dan hadiah pertama tetap tersimpan.</p><button class="danger" id="confirm-buoyancy-reset">Ya, ulangi S14</button>');$('confirm-buoyancy-reset').onclick=()=>{dispatchBuoyancy({type:'reset'});if(world?.swimming)world.returnShore();closePanel();};};
  $('reset-irrigation').onclick=()=>{openPanel('Ulangi penyelidikan S15?', '<p>Hanya S15 diulang. Misi lain dan hadiah pertama tetap tersimpan.</p><button class="danger" id="confirm-irrigation-reset">Ya, ulangi S15</button>');$('confirm-irrigation-reset').onclick=()=>{dispatchIrrigation({type:'reset'});world?.recoverBoat();if(world?.region==='river')world.resetPosition();closePanel();};};
  $('reset-river').onclick=()=>{openPanel('Ulangi pengamatan S13?', '<p>Hanya S13 diulang. M01, M14, Pos Rimba, dan riwayat hadiah pertama tetap tersimpan.</p><button class="danger" id="confirm-river-reset">Ya, ulangi S13</button>');$('confirm-river-reset').onclick=()=>{dispatchRiver({type:'reset'});if(world?.region==='river')world.resetPosition();closePanel();};};
  $('reset-rimba').onclick=()=>{openPanel('Ulangi Latihan Pos Rimba?', '<p>Hanya latihan W03-LOG01 yang diulang. M01, M14, dan riwayat hadiah pertama tetap tersimpan.</p><button class="danger" id="confirm-rimba-reset">Ya, ulangi Latihan Pos Rimba</button>');$('confirm-rimba-reset').onclick=()=>{rimbaSession.settle('home');dispatchRimba({type:'reset'});if(world?.region==='rimba')world.resetPosition();closePanel();};};
  $('reset-garden').onclick=()=>{
    openPanel('Ulangi Percobaan M14?', '<p>Hari, rencana, petak, air, data, dan kesimpulan M14 akan dimulai ulang. M01 dan catatan hadiah pertama tetap tersimpan.</p><button class="danger" id="confirm-garden-reset">Ya, ulangi percobaan M14</button>');
    $('confirm-garden-reset').onclick=()=>{dispatchGarden({type:'reset'});closePanel();};
  };
  $('reset-progress').onclick = () => {
    openPanel('Ulangi penyelidikan?', '<p>Bukti, jurnal, dan hasil M01 lokal akan dihapus dan digantikan penyelidikan baru. Ekspor cadangan melalui Pengaturan jika ingin menyimpan hasil lama.</p><button class="danger" id="confirm-reset">Ya, mulai ulang M01</button><button class="secondary" id="cancel-reset">Batal</button>');
    $('cancel-reset').onclick = settings;
    $('confirm-reset').onclick = () => { progress = resetProgress(progress); persist(); world?.setTrial(false); world?.resetPosition(); updateMission(); closePanel(); toast('Penyelidikan baru dimulai. Temui Bu Nara.'); };
  };
}
function setMode(mode: InputMode) {
  buoyancyUI.cancel();irrigationUI.cancel();riverUI.cancel();clearInput(); modeSelect.value = mode; document.body.dataset.mode = mode;
  if (world) world.mode = mode;
}
function updateClassStatus() {
  const status = $('class-status');
  status.hidden = !classroom;
  document.body.dataset.playMode = classroom ? 'classroom' : 'adventure';
  document.body.dataset.classPaused = String(classPaused());
  document.querySelector<HTMLElement>('.hud')!.inert = classPaused() || classBusy;
  if (classroom && classRun) {
    const time = classElapsed(classRun.elapsedMs);
    const goal = classroom.config.minutes;
    $('class-mode').textContent = classPaused() ? 'Lanjutkan kelas' : 'Kelas';
    status.textContent = `Kelas ${classroom.config.grade} · ${classroom.config.code} · Giliran ${classRun.turn} · ${classAssistance[classroom.config.help]} · ${time}${goal ? ` / ${goal} menit` : ''}${goal && classRun.elapsedMs >= goal*60_000 ? ' · Waktu target tercapai' : ''}`;
    const timer = document.getElementById('class-panel-time');
    if (timer) timer.textContent = `Waktu aktif ${time}${goal ? ` / ${goal} menit` : ''}`;
  } else $('class-mode').textContent = 'Kelas';
}
function setClassHelp() {
  const guided = classroom?.config.help === 'guided';
  $('class-help-note').hidden = classroom?.config.help !== 'challenge';
  const card = document.querySelector<HTMLElement>('.mission-card')!;
  if (classroom) {
    card.classList.toggle('compact', !guided);
    card.querySelector('.mission-note')!.textContent =
      classroom.config.help === 'challenge' ? 'Tantangan · pilih bukti dan jelaskan alasanmu.'
      : guided ? 'Dibimbing · ikuti langkah yang disorot.' : 'Mandiri · buka langkah saat diperlukan.';
  } else card.querySelector('.mission-note')!.innerHTML = `${icon('leaf')} Amati. Bandingkan. Temukan.`;
  if (classroom) updateMissionDetails(card.classList.contains('compact'));
}
function placeClassPlayer(target: ClassTarget, start: ClassConfig['start']) {
  if (!world) return;
  const site = classLaunch(target,start);
  if (world.region !== site.region) return;
  world.position.set(site.point.x,0,site.point.z);
  world.resetCamera();
}
async function saveClassChange() {
  persist(); await saveChain;
  if (storageBlocked) throw new Error('Sesi belum tersimpan. Muat ulang data atau coba simpan lagi.');
}
async function switchClass(open:()=>Promise<Classroom | null>, restoreAdventure: boolean) {
  if (!world || classBusy || travelling || importBusy || storageBlocked) throw Error('Selesaikan tindakan yang sedang berjalan dahulu.');
  classBusy = true;
  updateClassStatus();
  clearInput();
  try {
    // Cancel transient instruments before taking the outgoing snapshot.
    closePanel();
    world.paused = true;
    if (!classroom) adventureMode = world.mode;
    applyRuntimeGame(settleGameForLoad(currentGame()));
    await saveClassChange();
    const adventure = restoreAdventure ? await loadGame() : null;
    const next = await open();
    setFieldMode(false);
    classroom = next;
    classRun = next ? structuredClone(next.run) : null;
    classSavedTime = classRun?.elapsedMs ?? 0;
    const game = next?.game ?? adventure;
    if (!game) throw Error('Sesi tidak tersedia.');
    economy = next?.economy ?? adventure!.economy;
    saveRevision = adventure?.saveRevision ?? 0;
    walletUI.commit(economy,[]);
    applyRuntimeGame(settleGameForLoad(game), defaultAppearance());
    world.setRegion(travel.region);
    world.resetPosition();
    if (next) placeClassPlayer(next.config.target,next.config.start);
    setMode(classRun?.controller ?? adventureMode ?? (modeSelect.value as InputMode));
    refreshWorld(); updateRegionUI(); updateMission(); setClassHelp();
    document.body.dataset.saveState = 'committed';
    saveLabel(next ? '● Sesi kelas tersimpan' : '● Petualangan dimuat');
  } catch (error) {
    toast(error instanceof Error ? error.message : 'Sesi kelas gagal dibuka.');
    throw error;
  } finally {
    classBusy = false;
    classTick = performance.now();
    world.paused = panel.open || !started || storageBlocked || classPaused();
    updateClassStatus();
  }
  if (!started) startPlaying();
}
function assessmentOwner(): AssessmentOwner | null {
  if (classroom) return { id:classroom.id,mode:'classroom' };
  return economy ? { id:economy.profileId,mode:'adventure' } : null;
}
const assessmentUI = createAssessmentUI({
  open:openPanel, back:()=>void classroomUI.menu(), game:currentGame, current:()=>classroom, owner:assessmentOwner,
  deliveries:()=>void lanUI.deliveries(),
  async submit(owner, mission, response, previousCount) {
    await saveChain;
    const active = assessmentOwner();
    if (storageBlocked||classBusy||importBusy||owner.id!==active?.id||owner.mode!==active.mode)
      throw Error('Sesi berubah atau progres belum tersimpan. Buka kembali evaluasi.');
    const committed = classroom?.game ?? await loadGame();
    if (owner.mode==='adventure'&&committed.economy?.profileId!==owner.id) throw new SaveConflict();
    return submitAssessment(owner,mission,response,previousCount,committed);
  },
});
const lanUI = createLANUI({
  open:openPanel, back:()=>void classroomUI.menu(), current:()=>classroom,
  async join(enrollment) {
    await gameReady;
    if (!world) throw Error('Buka sesi dengan perangkat yang dapat menjalankan misi 3D.');
    await switchClass(()=>linkLANClassroom(enrollment,classroom?.id??null),false);
    if (new URLSearchParams(location.hash.slice(1)).has('kelas')) history.replaceState(null,'',location.pathname+location.search);
  },
});
const classroomUI = createClassroomUI({
  current:()=>classroom, run:()=>classRun, activeMission:()=>travel.activeMission,
  choices:Array.from($<HTMLSelectElement>('active-mission').options, option=>[option.value as MissionId,option.textContent??option.value] as const),
  list:listClassrooms, open:openPanel, close:closePanel,
  evaluate:()=>void assessmentUI.list(), report:()=>void assessmentUI.report(),
  joinLAN:()=>lanUI.showJoin(), teacherLAN:()=>void lanUI.showTeacher(), deliveries:()=>void lanUI.deliveries(),
  create: config => switchClass(()=>createClassroom(config,classroom?.id??null),false),
  select: id => switchClass(()=>openClassroom(id,classroom?.id??null),id===null),
  async update(run) {
    if (!classroom || !classRun || storageBlocked || classBusy) throw Error('Sesi kelas belum tersedia.');
    classRun = { ...run, elapsedMs:classRun.elapsedMs };
    classTick = performance.now();
    if (world) world.paused = panel.open || run.paused;
    setMode(run.controller); updateClassStatus();
    await saveClassChange();
  },
  async reset(target) {
    if (!world || !classroom || !classRun || classBusy || storageBlocked) throw Error('Sesi belum dapat diulang.');
    if (target !== classSelectedAttempt(classroom.config, travel.activeMission)) throw Error('Pilih percobaan aktif dahulu.');
    const count = classRun.attempts[target] ?? 1;
    classRun = {...classRun, attempts:{...classRun.attempts,[target]:count+1}};
    applyRuntimeGame(resetClassAttempt(settleGameForLoad(currentGame()),target));
    const launch = classLaunch(target,classroom.config.start);
    travel = {region:launch.region,activeMission:classPrimary(target)};
    world.setRegion(travel.region);world.resetPosition();placeClassPlayer(target,classroom.config.start);
    refreshWorld();updateRegionUI();updateMission();
    await saveClassChange();
  },
});
$('class-mode').onclick = $('welcome-class').onclick = () => { if (!classBusy) void classroomUI.menu(); };
$('mission-evaluation').onclick = () => { if (!classBusy&&!classPaused()) void assessmentUI.list(); };
window.setInterval(() => {
  const now = performance.now(), elapsed = Math.round(now - classTick);
  classTick = now;
  if (!classRun || !started || classPaused() || classBusy || storageBlocked || document.hidden) return;
  classRun.elapsedMs += Math.min(elapsed, 1500);
  updateClassStatus();
  if (classRun.elapsedMs - classSavedTime >= 5000 && document.body.dataset.saveState !== 'pending') persist();
}, 1000);

async function fullscreen() {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    else await document.exitFullscreen();
  } catch { toast('Layar penuh tidak tersedia. Kamu tetap dapat bermain di tampilan ini.'); }
}
function interaction() { if(world?.onPatrolFrame){if(world.arenaCombat?.kind==='wild')wildUI.key('e');else if(world.arenaCombat?.kind==='canopy')canopyBoss.key('e');else if(world.rimbaQuestArea)rimbaQuest.key('e');else gardenDuel.key('e');return;} if(classPaused()||classBusy)return; if(world?.cargo.aboard){cargoUI.exit();return;} const near = world?.nearest(); if (near) interactAt(near); else world?.waveToNeighbour(); }

function startPlaying() {
  if (!world||storageBlocked||classBusy) return;
  started = true; fieldAudio.play(preferences.music); setMode(classRun?.controller ?? modeSelect.value as InputMode); world.paused = classPaused();
  updateClassStatus();
  document.querySelector<HTMLElement>('.welcome')!.hidden = true;
  document.querySelector<HTMLElement>('.hud')!.hidden = false;
  if ($<HTMLInputElement>('fullscreen').checked) void fullscreen();
  walletUI.started();
  if(world.mode==='hp' && !classroom) return;
  toast(progress.accepted || garden.accepted ? 'Selamat kembali! Buka Jurnal untuk melihat bukti yang tersimpan.' : 'Selamat datang! Temui Bu Nara atau pilih langkah pertama pada kartu misi.');
}
async function launchCatalogMission(id: MissionId, completed: boolean) {
  if (!world || travelling || importBusy || storageBlocked || classBusy || classPaused() || !allowMission(id)) return;
  if (world.cargo.aboard || world.dive.controlled || world.rov.active || world.boat.aboard
      || world.swimming || world.expedition.controlledPose) {
    const feedback = $('mission-launch-feedback');
    feedback.textContent = 'Kembali ke pos aman atau turun dari kendaraan sebelum berpindah misi.';
    feedback.hidden = false;
    return;
  }

  const wasStarted = started;
  const previousTravel = {...travel};
  closePanel();
  setFieldMode(false);
  travel = {...travel, activeMission:id};
  updateMission();
  if (classroom) {
    persist();
    if (!wasStarted) startPlaying();
    return;
  }

  const first = classLaunch(id,'first');
  const resume = nextMissionPlace && nextMissionPlace !== first.place;
  const target = resume ? regionOf(nextMissionPlace!) : first.region;
  applyRuntimeGame(settleGameForLoad(currentGame()));
  travel = {region:target, activeMission:id};
  travelling = true;
  world.paused = true;
  try {
    persist();
    await saveChain;
    if (storageBlocked) {
      travel = previousTravel;
      updateMission();
      return;
    }
    world.setRegion(target);
    world.resetPosition();
    if (!resume) {
      world.position.set(first.point.x,0,first.point.z);
      world.resetCamera();
    }
    refreshWorld();
    updateRegionUI();
    updateMission();
    if (!wasStarted) startPlaying();
    if (completed) missionJournal();
    else if(world.mode==='hp') toast('Ketuk Misi untuk melihat langkah berikutnya.');
    else toast(resume ? 'Progres dipulihkan. Ikuti langkah aktif pada kartu misi.' : 'Tiba di pos misi. Pilih langkah aktif untuk memulai.');
  } finally {
    travelling = false;
    world.paused = !started || storageBlocked || classPaused() || panel.open;
  }
}

function showVault(secret=false,leave:()=>void=showMissionCenter){
  if(!world||classroom||storageBlocked||importBusy||travelling||classBusy||world.onPatrolFrame)return;
  openPanel(secret?'Nyanyian Karang':'Kubah Pasang','',secret?'A14 · RAHASIA':'A13 · PESISIR');
  panel.classList.remove('character-interaction','npc-conversation');
  world.arenaOpen=true;
  disposeArena=mountVault($('panel-content'),{
    progress:expedition.vault??newVault(),secret,leave,exitLabel:leave===showMissionCenter?'Pusat Misi':'Kembali ke Atlas',appearance:appearance??undefined,
    batterySaver:preferences.batterySaver,lowQuality:preferences.lowQuality,
    resolution:preferences.resolution,reduced:preferences.reducedMotion,bonus:explorerProfile().bonuses.extraTime,
    cue:(ok,note)=>fieldAudio.cue(preferences.effects,!ok,note),
    save:async vault=>{
      if(classroom||storageBlocked||importBusy)return false;
      expedition={...expedition,vault:mergeVault(expedition.vault,vault)};
      return saveExplorer();
    },
  });
}
function bossLabel(){
  const count=Object.values(expedition.bosses??newRecord()).filter(n=>n===3).length;
  return count?count+'/3 tuntas':'3 bos';
}
function showBosses(tempo:CombatTempo=preferences.combatTempo){
  if(!world||classroom||storageBlocked||importBusy||travelling||classBusy||world.onPatrolFrame)return;
  if(!started)startPlaying();
  openPanel('Bos wilayah','','EKSPEDISI 2.0');
  panel.classList.remove('character-interaction','npc-conversation');
  world.arenaOpen=true;
  disposeArena=mountBosses($('panel-content'),{
    record:expedition.bosses??newRecord(),appearance:appearance??undefined,
    batterySaver:preferences.batterySaver,lowQuality:preferences.lowQuality,
    resolution:preferences.resolution,reduced:preferences.reducedMotion,tempo,
    profile:explorerProfile,tree:current=>showTree(()=>showBosses(current)),cue:low=>fieldAudio.cue(preferences.effects,low),leave:showMissionCenter,
    save:async bosses=>{
      if(classroom||storageBlocked||importBusy)return false;
      expedition={...expedition,bosses};
      return saveExplorer();
    },
  });
}
$('welcome-boss').onclick=()=>showBosses();
function caveLabel(){
  const xp=caveXP(expedition.cave);
  return xp===200?'Tuntas':expedition.cave?'Lanjut · '+xp+' XP':'Dungeon';
}
function showCrystal(){
  if(!world||classroom||storageBlocked||importBusy||travelling||classBusy||world.onPatrolFrame)return;
  if(!started)startPlaying();
  openPanel('Gua Kristal','','EKSPEDISI 2.0');
  panel.classList.remove('character-interaction','npc-conversation');
  world.arenaOpen=true;
  disposeArena=mountCrystal($('panel-content'),{
    progress:expedition.cave??newCave(),appearance:appearance??undefined,
    batterySaver:preferences.batterySaver,lowQuality:preferences.lowQuality,
    resolution:preferences.resolution,reduced:preferences.reducedMotion,
    cue:ok=>fieldAudio.cue(preferences.effects,!ok),leave:showMissionCenter,
    save:async cave=>{
      if(classroom||storageBlocked||importBusy)return false;
      expedition={...expedition,cave};
      return saveExplorer();
    },
  });
}
$('welcome-cave').onclick=showCrystal;
function showMissionCenter() {
  if (!world || storageBlocked || importBusy || travelling || classBusy || classPaused()) return;
  const choices = Array.from($<HTMLSelectElement>('active-mission').options, option =>
    [option.value as MissionId,option.textContent ?? option.value] as const).filter(([id]) => classCanUse(id));
  openPanel('Pusat Misi','','JELAJAH SAINS');
  panel.classList.remove('character-interaction');
  panel.classList.add('mission-center-dialog');
  if(world) world.staticMenu=true;
  openMissionCenter($('panel-content'),choices,currentGame(),!!classroom, showArena, ()=>showCanopy(), showChapterMission, showEstuary, showRidge, showOrbit, secret=>showVault(secret), (id, completed) => void launchCatalogMission(id, completed));
  kitEntry($('panel-content').querySelector<HTMLElement>('.mission-center')!,showMissionCenter);
  if(!classroom){
    const entry=document.createElement('button');
    entry.id='center-wild';entry.className='wild-entry';
    entry.innerHTML='<small>2.0</small> Rimba Liar <span>'+wildLabel()+' ›</span>';
    entry.onclick=enterWild;
    const cave=document.createElement('button');
    cave.id='center-cave';cave.className='wild-entry';
    cave.innerHTML='<small>2.0</small> Gua Kristal <span>'+caveLabel()+' ›</span>';
    cave.onclick=showCrystal;
    const boss=document.createElement('button');
    boss.id='center-boss';boss.className='wild-entry';
    boss.innerHTML='<small>2.0</small> Bos Wilayah <span>'+bossLabel()+' ›</span>';
    boss.onclick=()=>showBosses();
    const tree=document.createElement('button'),p=explorerProfile();
    tree.id='center-tree';tree.className='kit-entry';
    tree.textContent='Pohon kemampuan · '+(budget(p.level)-spent(p.kit.tree??blankTree()))+' poin tersisa ›';
    tree.onclick=()=>showTree(showMissionCenter);
    $('open-kit').after(tree,entry,cave,boss);
  }
}
const wildUI=createWildUI({
  open:openPanel,close:closePanel,center:showMissionCenter,clear:()=>clearInput(),
  cue:low=>fieldAudio.cue(preferences.effects,low),
  save:async id=>{
    if(storageBlocked||classroom||importBusy)return false;
    if(expedition.wild?.includes(id))return true;
    expedition={...expedition,wild:[...(expedition.wild??[]),id]};
    return saveExplorer();
  },
});
function wildLabel(){
  const count=expedition.wild?.length??0;
  return count===4?'Main lagi':count?'Lanjut · '+count+'/3 suar':'Jelajah 3D';
}
async function enterWild(){
  if(!world||world.onPatrolFrame||classBusy||classroom||storageBlocked||importBusy||travelling)return;
  if(world.locomotionMode!=='land'||world.pushing){
    const msg=$('mission-launch-feedback');msg.hidden=false;msg.textContent='Kembali ke darat tanpa kendaraan atau gerobak untuk masuk Rimba.';return;
  }
  setFieldMode(false);
  if(await enterCanopyWorld()&&!classroom&&!storageBlocked)wildUI.start(world,expedition.wild??[],explorerProfile().adventure);
}
$('welcome-wild').onclick=enterWild;
async function enterCanopyWorld() {
  if (!world || storageBlocked || classroom || travelling) return false;
  if (world.cargo.aboard || world.dive.controlled || world.rov.active || world.boat.aboard ||
      world.swimming || world.expedition.controlledPose || world.pushing) {
    toast('Kembali ke jalur darat tanpa kendaraan untuk menjelajahi Rimba.');return false;
  }
  if (!started) startPlaying();
  closePanel();
  await changeRegion('rimba');
  return !storageBlocked && world.region==='rimba';
}
async function walkCanopyTrail(mode:StoryMode,route:Route) {
  if (!await enterCanopyWorld() || !world) return;
  const place=route==='kanopi'?'forestBoardwalk':'forestRestoration';
  canopyTrail={mode,route,place};
  navigate(place,true);
  toast('Ikuti jalur menuju '+(route==='kanopi'?'titian papan':'petak restorasi')+'. Berjalan sendiri atau ikuti penanda.');
}
async function crossCanopyBridge() {
  if (expedition.canopy?.campaign?.step!=='complete' || !await enterCanopyWorld() || !world) return;
  world.setCanopyRestored(true);clearInput();
  world.position.set(crossingEntry.x,0,crossingEntry.z);world.resetCamera();
  world.goTo({x:-2,z:crossingEntry.z},()=>toast('Tiba di jalan timur. Suar Rimba aktif.'));
  toast('Menyeberangi Jembatan Kanopi. Gunakan kendali gerak untuk berhenti.');
}
async function saveCanopy(mode:StoryMode,run:CanopyRun) {
  if(classroom || storageBlocked || importBusy) return false;
  if(mode==='campaign'&&expedition.canopy?.campaign?.step==='complete')return true;
  expedition={...expedition,canopy:mergeCanopy(expedition.canopy,{[mode]:run})};
  persist();await saveChain;
  if(!storageBlocked && mode==='campaign' && run.step==='complete') {
    world?.setCanopyRestored(true);updateRegionUI();
  }
  return !storageBlocked;
}
function showCanopy(resume?:StoryMode|CanopyRun,solo=false) {
  if (classroom || storageBlocked || importBusy || travelling || !world) return;
  openPanel('Suar Padam di Rimba','','A03 · EKSPEDISI');
  panel.classList.remove('character-interaction');panel.classList.add('arena-dialog');
  world.arenaOpen=true;
  disposeArena=mountCanopy($('panel-content'),{
    progress:()=>expedition, stats:()=>explorerStats(expedition,fieldNotes.patrols), leave:showMissionCenter, cross:()=>void crossCanopyBridge(),
    walk:(mode,route)=>void walkCanopyTrail(mode,route), resume,solo,
    boss:encounter=>queueMicrotask(()=>void enterRimbaQuest(encounter)),
    explore:run=>queueMicrotask(()=>void enterRimbaQuest(run)),
    cue:low=>fieldAudio.cue(preferences.effects,low), reduced:preferences.reducedMotion,
    save:saveCanopy,
  });
}
const canopyBoss=createCanopyBoss({
  profile:explorerProfile,saveKit,
  open:openPanel,close:closePanel,clear:()=>clearInput(),exit:showMissionCenter,lobby:()=>showCanopy(),
  save:saveCanopy,cue:low=>fieldAudio.cue(preferences.effects,low),
  finish:(mode,run)=>showCanopy(run,mode==='solo'),
});
const gardenDuel=createGardenDuel({
  checkpoint:()=>expedition.chapterOne?.A01??0,
  save:step=>{
    if(storageBlocked||classroom||importBusy)return Promise.resolve(false);
    if((expedition.chapterOne?.A01??0)>=step)return Promise.resolve(true);
    expedition={...expedition,chapterOne:{...expedition.chapterOne,A01:step}};
    return saveExplorer();
  },
  open:openPanel,close:closePanel,clear:()=>clearInput(),center:showMissionCenter,
  next:()=>showChapterMission('A02'),cue:low=>fieldAudio.cue(preferences.effects,low),
});
async function enterGardenDuel(){
  if(!world||world.onPatrolFrame||classBusy)return;
  if(world.locomotionMode!=='land'||world.pushing){
    const feedback=$('mission-launch-feedback');
    feedback.textContent='Kembali ke jalur darat tanpa kendaraan untuk menghadapi drone.';
    feedback.hidden=false;return;
  }
  if(!started)startPlaying();
  closePanel();
  setFieldMode(false);
  await changeRegion('garden');
  if(world.region==='garden'&&!storageBlocked&&!classroom)gardenDuel.start(world,explorerProfile().bonuses);
}
const rimbaQuest=createRimbaQuest({
  bonuses:()=>explorerProfile().bonuses,
  open:openPanel,close:closePanel,clear:()=>clearInput(),center:showMissionCenter,
  cue:low=>fieldAudio.cue(preferences.effects,low),
  canopy:showCanopy,
  completed:()=>expedition.canopy?.campaign?.step==='complete',
  saveRescue:run=>saveCanopy('campaign',run),
  saveRelay:async step=>{
    if(classroom||storageBlocked||importBusy)return false;
    if((expedition.chapterOne?.A02??0)>=step)return true;
    expedition={...expedition,chapterOne:{...expedition.chapterOne,A02:step}};
    return saveExplorer();
  },
});
async function enterRimbaQuest(progress:number|CanopyRun|Encounter){
  if(!world||world.onPatrolFrame||classBusy||classroom||storageBlocked||importBusy||travelling)return;
  if(world.locomotionMode!=='land'||world.pushing){
    const warning=document.createElement('p');warning.setAttribute('role','alert');
    warning.textContent='Kembali ke darat tanpa kendaraan atau gerobak untuk masuk Rimba.';
    $('panel-content').prepend(warning);return;
  }
  setFieldMode(false);
  if(!await enterCanopyWorld()||classroom||storageBlocked)return;
  if(typeof progress==='object'&&'mode' in progress)canopyBoss.start(world,progress);
  else rimbaQuest.start(world,progress);
}
function showChapterMission(id:ChapterMission) {
  if (classroom || storageBlocked || importBusy || travelling || !world) return;
  if(id==='A01')void enterGardenDuel();
  else void enterRimbaQuest(expedition.chapterOne?.A02??0);
}
function showOrbit(id:OrbitId) {
  if(classroom||storageBlocked||importBusy||travelling||!world) return;
  openPanel(orbit[id].title,'',id+' · BAB IV');
  panel.classList.remove('character-interaction');panel.classList.add('arena-dialog');
  world.arenaOpen=true;
  disposeArena=mountOrbit($('panel-content'),id,{
    index:expedition.orbit?.[id]??0,slow:phoneScreen||preferences.reducedMotion,reduced:preferences.reducedMotion,
    leave:showMissionCenter,cue:ok=>fieldAudio.cue(preferences.effects,!ok),
    next:()=>id==='A12'?void returnToBeacons():showOrbit(id==='A10'?'A11':'A12'),
    save:async step=>{
      if(classroom||storageBlocked||importBusy) return false;
      expedition={...expedition,orbit:mergeOrbit(expedition.orbit,{[id]:step})};
      persist();await saveChain;
      return !storageBlocked;
    },
  });
}
async function returnToBeacons() {
  if(!world||storageBlocked||classroom||travelling||importBusy||!orbitComplete(expedition.orbit,'A12')) return;
  if(world.cargo.aboard||world.boat.aboard||world.dive.equipped||world.rov.active||
     world.swimming||world.expedition.controlledPose||world.pushing) {
    $('panel-content').querySelector('output')!.textContent='Kembali ke darat atau masuk ke stasiun dahulu untuk menuju Kota.';
    return;
  }
  if(!started) startPlaying();
  setFieldMode(false);
  if(world.region!=='town') await changeRegion('town');
  if(storageBlocked||world.region!=='town'||classroom||travelling) return;
  const observatory=world.places.find(place=>place.id==='observatory')!;
  world.stop();world.position.set(observatory.x,0,observatory.z+world.approach('observatory'));
  world.resetCamera();showBeacons();
}
function showBeacons() {
  if(!world||world.region!=='town'||classroom||storageBlocked||travelling) return;
  const sites=[
    {name:'Rimba',region:'rimba',active:expedition.canopy?.campaign?.step==='complete',reward:'Jembatan Kanopi',open:()=>showCanopy()},
    {name:'Sungai dan Pesisir',region:'coast',active:estuaryComplete(expedition.estuary,'A06'),reward:'Feri warga',open:()=>showEstuary('A06')},
    {name:'Bengkel dan Geopark',region:'geopark',active:ridgeComplete(expedition.ridge,'A09'),reward:'Lift tebing',open:()=>showRidge('A09')},
    {name:'Antariksa dan Kota',region:'space',active:orbitComplete(expedition.orbit,'A12'),reward:'Kendali lokal',open:()=>showOrbit('A12')},
  ];
  const total=sites.filter(site=>site.active).length;
  openPanel('Peta suar',`<p>${total} dari 4 suar aktif. Pilih wilayah untuk membuka misi pemulihannya.</p>
    <div class="beacon-map">${sites.map(site=>`<button type="button" class="${site.active?'lit':''}">
      <img src="./atlas/${site.region}.webp" alt=""><strong>${site.name}</strong>
      <span>${site.active?'Aktif':'Belum aktif'} · ${site.reward}</span></button>`).join('')}</div>
    <button class="secondary" id="beacon-center">Ke Pusat Misi</button>`,'OBSERVATORIUM KOTA');
  panel.classList.remove('character-interaction');
  $('panel-content').querySelectorAll<HTMLButtonElement>('.beacon-map button').forEach((button,i)=>button.onclick=sites[i].open);
  $('beacon-center').onclick=showMissionCenter;
}
function showRidge(id:RidgeId) {
  if(classroom||storageBlocked||importBusy||travelling||!world) return;
  openPanel(ridge[id].title,'',id+' · BAB III');
  panel.classList.remove('character-interaction');panel.classList.add('arena-dialog');
  world.arenaOpen=true;
  disposeArena=mountRidge($('panel-content'),id,{
    index:expedition.ridge?.[id]??0,slow:phoneScreen||preferences.reducedMotion,reduced:preferences.reducedMotion,
    leave:showMissionCenter,cue:ok=>fieldAudio.cue(preferences.effects,!ok),
    next:()=>id==='A09'?void takeCliffLift(true):showRidge(id==='A07'?'A08':'A09'),
    save:async step=>{
      if(classroom||storageBlocked||importBusy) return false;
      expedition={...expedition,ridge:mergeRidge(expedition.ridge,{[id]:step})};
      persist();await saveChain;
      if(!storageBlocked && !classroom) world?.setCliffLift(ridgeComplete(expedition.ridge,'A09'));
      return !storageBlocked;
    },
  });
}
async function takeCliffLift(up:boolean) {
  if(!world||classroom||travelling||storageBlocked||importBusy||!ridgeComplete(expedition.ridge,'A09')) return;
  if((geopark.exercise&&!geopark.arrived)||sideRouteActive()||world.cargo.aboard||world.boat.aboard||world.dive.equipped||
     world.rov.active||world.swimming||world.expedition.controlledPose||world.pushing) {
    const message='Selesaikan latihan jalur dan kembali ke darat tanpa kendaraan atau alat sebelum memakai lift.';
    const output=$('panel-content').querySelector('output');
    if(output) output.textContent=message;
    else {
      const note=document.createElement('p');note.setAttribute('role','status');note.textContent=message;
      $('panel-content').append(note);
      note.scrollIntoView({block:'nearest'});
    }
    return;
  }
  if(!started) startPlaying();
  if(world.region!=='geopark') await changeRegion('geopark');
  if(storageBlocked||world.region!=='geopark'||classroom||travelling||sideRouteActive()) return;
  const scene=world;
  scene.stop();scene.endInteraction();scene.resetCamera();
  const destination=up?'Dataran tinggi':'Terminal Geopark';
  openPanel(destination,'<button class="secondary" id="lift-skip">Langsung tiba</button>','LIFT TEBING');
  panel.classList.remove('character-interaction');panel.classList.add('lift-ride');
  const start=performance.now();
  let frame=0;
  disposeArena=()=>{
    cancelAnimationFrame(frame);scene.rideLift(up?1:0);
    panel.classList.remove('lift-ride');scene.resetCamera();
  };
  $('lift-skip').onclick=closePanel;
  function move(now:number) {
    const t=Math.min(1,Math.max(0,(now-start)/4400));
    const fraction=t*t*(3-2*t);
    scene.rideLift(up?fraction:1-fraction);
    if(t<1) frame=requestAnimationFrame(move);
    else closePanel();
  }
  if(preferences.reducedMotion) closePanel();
  else move(start);
}
function showEstuary(id:EstuaryId) {
  if (classroom || storageBlocked || importBusy || travelling || !world) return;
  openPanel(estuary[id].title,'',id+' · EKSPEDISI');
  panel.classList.remove('character-interaction');panel.classList.add('arena-dialog');
  world.arenaOpen=true;
  disposeArena=mountEstuary($('panel-content'),id,{
    progress:expedition.estuary??{},leave:showMissionCenter,reduced:preferences.reducedMotion,
    cue:success=>fieldAudio.cue(preferences.effects,!success),
    next:()=>showEstuary(id==='A04'?'A05':'A06'),ferry:showFerry,
    save:async update=>{
      if(classroom || storageBlocked || importBusy) return false;
      expedition={...expedition,estuary:mergeEstuary(expedition.estuary,update)};
      persist();await saveChain;
      if(!storageBlocked) world?.setFerryService(estuaryComplete(expedition.estuary,'A06'));
      return !storageBlocked;
    },
  });
}
function addFerryButton() {
  if(classroom || !estuaryComplete(expedition.estuary,'A06')) return;
  const button=document.createElement('button');
  button.className='secondary';button.type='button';button.textContent='Naik feri warga';
  button.onclick=showFerry;$('panel-content').append(button);
}
function showFerry() {
  if (!world || classroom || storageBlocked || importBusy || travelling || !estuaryComplete(expedition.estuary,'A06')) return;
  if (world.cargo.aboard || world.boat.aboard || world.dive.equipped || world.rov.active ||
      world.swimming || world.expedition.controlledPose || world.pushing) {
    toast('Turun dari kendaraan dan simpan perlengkapan sebelum naik feri.');return;
  }
  const stops={
    river:{label:'Dermaga Sungai',region:'river',land:{x:0,z:12}},
    coast:{label:'Dermaga Pesisir',region:'coast',land:{x:-3,z:14}},
    buoy:{label:coastalDocks.irrigation.name,region:'coast',land:coastalDocks.irrigation.land},
  } as const;
  const departure=world.region==='coast'?(world.position.x>18?'buoy':'coast'):'river';
  openPanel('Feri warga',`<section class="estuary" data-reduced="${preferences.reducedMotion}">
    <div class="estuary-field"><img class="estuary-boat" src="${ferryArt}" alt="Feri di teluk"></div>
    <div class="estuary-console"><h3>Berangkat dari ${stops[departure].label}</h3>
    <p>Pilih dermaga tujuan.</p><div class="estuary-actions"></div></div></section>`,'W04 ↔ W05');
  panel.classList.remove('character-interaction');panel.classList.add('arena-dialog');world.arenaOpen=true;
  const controls=$('panel-content').querySelector<HTMLElement>('.estuary-actions')!;
  for (const key of ['river','coast','buoy'] as const) {
    if(key===departure || key==='buoy'&&!expedition.estuary?.buoy) continue;
    const stop=stops[key],button=document.createElement('button');
    button.className='primary';button.textContent='Berlayar ke '+stop.label;controls.append(button);
    button.onclick=()=>{
      const section=controls.closest('section')!;
      section.classList.add('ferry-voyage');
      section.querySelector('h3')!.textContent='Pelayaran ke '+stop.label;
      section.querySelector('p')!.textContent='Feri mengikuti suar. Pilih sandar untuk turun dan menjelajah.';
      controls.replaceChildren(button);button.textContent='Sandar di '+stop.label;button.focus();
      button.onclick=async()=>{
        button.disabled=true;
        if(!world || storageBlocked || classroom || importBusy || travelling) return;
        if(!started) startPlaying();
        if(world.region!==stop.region) await changeRegion(stop.region);
        if(storageBlocked || world.region!==stop.region) {button.disabled=false;return;}
        closePanel();world.stop();world.position.set(stop.land.x,0,stop.land.z);world.resetCamera();
        toast('Feri tiba di '+stop.label+'.');
      };
    };
  }
}
function showArena() {
  if (classroom || storageBlocked || importBusy || !world) return;
  openPanel('Arena Latihan Rimba','','A00 · EKSPEDISI');
  panel.classList.remove('character-interaction');
  panel.classList.add('arena-dialog');
  world.arenaOpen = true;
  disposeArena = mountTrainingArena($('panel-content'), {
    progress: () => expedition, stats:()=>explorerStats(expedition,fieldNotes.patrols),
    leave: showMissionCenter,
    reducedMotion: preferences.reducedMotion,
    cue: () => fieldAudio.cue(preferences.effects),
    save: async checkpoint => {
      const next = advanceExpedition(expedition,checkpoint);
      if (next !== expedition) { expedition = next; persist(); }
      await saveChain;
      return !storageBlocked;
    },
  });
}
const phoneMissions=$('phone-missions');
const missionCard=document.querySelector<HTMLElement>('.mission-card')!;
phoneMissions.onclick=()=>{
  if(!started||!world||travelling||panel.open||classPaused()||classBusy||fieldMode) return;
  openPanel('Info misi','','PENJELAJAH');
  panel.classList.remove('character-interaction');
  panel.classList.add('mission-popup');
  world.staticMenu=true;
  phoneMissions.setAttribute('aria-expanded','true');
  // Move the live controls so the picker, progress and navigation always share one state.
  $('panel-content').append(missionCard);
  disposeArena=()=>{
    phoneMissions.after(missionCard);
    phoneMissions.setAttribute('aria-expanded','false');
    panel.classList.remove('mission-popup');
  };
};
$('mission-center').onclick = $('welcome-missions').onclick = showMissionCenter;

$('start').onclick = () => { if (!travelling) startPlaying(); };
$('close-panel').onclick = closePanel;
panel.addEventListener('close',lanUI.logout);
panel.addEventListener('close', () => { if(!panel.open){unmountArena();greenhouseUI.pause();world?.setSideAstronomy(null);} if (world) { world.paused = !started || panel.open || storageBlocked || classPaused() || classBusy; if (!panel.open) world.endInteraction(); } });
panel.addEventListener('click', e => {
  const r = panel.getBoundingClientRect();
  if (e.target === panel && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) closePanel();
});
$('settings').onclick = settings;
$('active-mission').onchange=e=>{const next=(e.target as HTMLSelectElement).value as MissionId;if (!allowMission(next)||classPaused()||classBusy) { updateMission();return; }flushMarketCarry();marketUI.pause();spaceUI.pause();geoparkUI.pause();pontoonUI.pause();solidUI.pause();hydraulicUI.pause();energyUI.pause();electromagnetUI.pause();travel.activeMission=(e.target as HTMLSelectElement).value as MissionId;updateMission();persist();};
$('journal').onclick = journal; $('inventory').onclick = inventory;
$('map').onclick = ()=>map(); $('mini-map').onclick = ()=>map();
$('run-toggle').onclick = () => { if (world && !world.paused) world.running = !world.running; };
$('camera-reset').onclick = () => world?.resetCamera();
$('rotate-left').onclick = () => { if (world) world.yaw += Math.PI / 4; };
$('rotate-right').onclick = () => { if (world) world.yaw -= Math.PI / 4; };
$('stop-walk').onclick = () => { clearInput(); toast('Perjalanan dihentikan.'); };
$('interact').onclick = interaction;
function toggleMissionDetails() {
  updateMissionDetails(document.querySelector('.mission-card')!.classList.toggle('compact'));
}
function updateMissionDetails(compact: boolean) {
  $('toggle-mission').textContent = compact ? '+' : '−';
  $('toggle-mission').setAttribute('aria-expanded', String(!compact));
  $('toggle-mission').setAttribute('aria-label', compact ? 'Buka rincian misi' : 'Ringkas daftar misi');
  $('mission-details').innerHTML = `${compact ? 'Lihat semua langkah' : 'Ringkas misi'} ${icon('arrow')}`;
}
$('toggle-mission').onclick = toggleMissionDetails;
$('mission-details').onclick = toggleMissionDetails;
document.querySelector('.brand')!.addEventListener('click', e => { e.preventDefault(); settings(); });

async function initialize() {
  try {
    try { classroom = await loadActiveClassroom(); }
    catch { toast('Sesi kelas belum dapat dibaca. Coba muat ulang sebelum membuka kembali kelas.'); }
    classRun = classroom ? structuredClone(classroom.run) : null;
    classSavedTime = classRun?.elapsedMs ?? 0;
    const saved = classroom ? { ...classroom.game, economy:classroom.economy, saveRevision:0, coinGrants:[] } : await loadGame();
    economy = saved.economy; saveRevision = saved.saveRevision; walletUI.commit(economy,saved.coinGrants,true);
    const settled = settleGameForLoad(saved);
    applyRuntimeGame(settled);
    $('welcome-wild').querySelector('span')!.textContent=wildLabel()+' ›';
    $('welcome-wild').hidden=!!classroom;
    $('welcome-cave').querySelector('span')!.textContent=caveLabel()+' ›';
    $('welcome-cave').hidden=!!classroom;
    $('welcome-boss').querySelector('span')!.textContent=bossLabel()+' ›';
    $('welcome-boss').hidden=!!classroom;
    if (settled !== saved) persist();
    if (classRun) modeSelect.value = classRun.controller;
    if (classroom) $('start').firstChild!.textContent = 'Lanjutkan sesi kelas ';
    if (!classroom && (progress.accepted || garden.accepted || rimba.accepted || river.accepted || buoyancy.accepted || irrigation.accepted || workshop.accepted || electromagnet.accepted || energy.accepted || coastal.accepted || pressure.accepted || hydraulic.accepted || solid.accepted || pontoon.accepted || geopark.accepted || space.accepted || market.accepted || greenhouse.accepted || cargo.accepted || album.accepted || forestFood.accepted || cells.accepted || health.history.length || lift.accepted || lighthouse.accepted || separation.accepted || bodyControl.accepted || corrosion.accepted || seeds.accepted || restoration.accepted || Object.values(sideProgress).some(lesson => lesson.accepted || lesson.reward) || travel.region!=='town')) { $('start').firstChild!.textContent = 'Lanjutkan petualangan '; saveLabel('● Progres sebelumnya dimuat'); }
  } catch(error) {
    storageError(error,false);
    toast('Data lokal belum dapat dibaca. Tutup tab versi lama lalu muat ulang. Jangan hapus penyimpanan; data lama tidak ditimpa otomatis.');
  }
  updateMission();updateClassStatus();setClassHelp();
  try {
    world = new World($<HTMLCanvasElement>('world'));world.onCargoFrame=cargoUI.frame;world.onMarketFrame=(dt,active)=>marketUI.frame(dt,active);world.onMarketMotion=d=>{if(market.parcel.state==='carried')marketCarryMm+=d*1000;};world.onSpaceFrame=(dt,active)=>spaceUI.frame(dt,active);world.onGeoFrame=(dt,active)=>geoparkUI.frame(dt,active);world.onPontoonFrame=(dt,active)=>pontoonUI.frame(dt,active);world.onSolidFrame=(dt,active)=>solidUI.frame(dt,active);world.onHydraulicFrame=(dt,active)=>hydraulicUI.frame(dt,active);world.onPressureFrame=(dt,active)=>pressureUI.frame(dt,active);world.onEnergyFrame=(dt,active)=>energyUI.frame(dt,active);world.onElectromagnetFrame=(dt,active)=>electromagnetUI.frame(dt,active);world.onRiverFrame=(dt,active)=>riverUI.frame(dt,active);world.onBuoyancyFrame=(dt,active)=>buoyancyUI.frame(dt,active);world.onSwimPractice=()=>{if(buoyancy.accepted&&!buoyancy.practice)dispatchBuoyancy({type:'practice'},undefined,true);};world.onIrrigationFrame=(dt,active)=>irrigationUI.frame(dt,active);world.onBoatTutorial=(stage,distanceMm)=>{if(irrigation.accepted)dispatchIrrigation({type:'tutorial',stage,distanceMm},undefined,true);}; world.setRimba(rimba);world.onRimbaMotion=(d,t,p)=>rimbaSession.motion(d,t,p);world.setRegion(travel.region);refreshWorld();updateRegionUI();
    if (classroom) placeClassPlayer(classroom.config.target,classroom.config.start);
    world.onDiveChange=()=>{clearInput();divingUI.render();};world.onDiveFrame=()=>divingUI.render();world.onDiveArrive=id=>{if(id==='entry')toast('Tiba di tangga permukaan. Pilih Keluar melalui tangga.');else divingUI.interact(id);};
    world.onExpeditionChange=()=>{clearInput();expeditionUI.render();};world.onExpeditionFrame=()=>expeditionUI.render();world.onEvaArrive=id=>expeditionUI.interact(id);
    world.setPlayerAppearance(appearance);
    setZoom(preferences.cameraDistance,false);world.reducedMotion = preferences.reducedMotion;
    world.batterySaver=preferences.batterySaver;
    world.combatTempo=preferences.combatTempo;
    world.setResolution(preferences.resolution,phoneScreen);
    world.setLowQuality(preferences.lowQuality);
    world.onRunModeChange = running => {
      if(world?.boat.aboard){$('run-toggle').setAttribute('aria-pressed',String(running));$('run-toggle').setAttribute('aria-label',`Mode ${running?'Jelajah':'Pelan'}; ketuk untuk ${running?'Pelan':'Jelajah'}`);$('run-toggle').innerHTML=`<span>${running?'Jelajah':'Pelan'}</span><small>Ketuk untuk ${running?'Pelan':'Jelajah'}</small>`;return;}
      $('run-toggle').setAttribute('aria-pressed', String(running));
      $('run-toggle').setAttribute('aria-label', `Mode ${running ? 'Lari' : 'Jalan'}; ketuk untuk ${running ? 'Jalan' : 'Lari'}`);
      $('run-toggle').innerHTML = `<span>${running ? 'Lari' : 'Jalan'}</span><small>Ketuk untuk ${running ? 'Jalan' : 'Lari'}</small>`;
    };
    world.onUpdate = (near,greeting) => {
      const place = world!.places.find(p => p.id === near);
      const neighbour=greeting && world!.places.find(p=>p.id===greeting);
      $('near-name').textContent = place?.name ?? (neighbour?neighbour.short:'Dekati warga atau penanda');
      $('interact').querySelector('span')!.textContent = place?.action ?? (neighbour?'Sapa':'Jelajahi');
      $<HTMLButtonElement>('interact').disabled = !place && !neighbour;
    };
    clearInput = bindInput(world, $('joystick'), interaction, key => {
      if(world?.onPatrolFrame&&!panel.open){if(world.arenaCombat?.kind==='wild')wildUI.key(key);else if(world.arenaCombat?.kind==='canopy')canopyBoss.key(key);else if(world.rimbaQuestArea)rimbaQuest.key(key);else if(world.arenaCombat)gardenDuel.key(key);else patrolUI.key(key);return;}
      if(shopUI.isOpen()){if(key==='escape')shopUI.cancel();return;}
      if(wardrobeUI.isOpen()){if(key==='escape')wardrobeUI.cancel();return;}
      if (key === 'escape') { if(buoyancyUI.trial.phase!=='idle'){buoyancyUI.cancel();return;} if(irrigationUI.sampling.phase!=='idle'){irrigationUI.cancel();return;} if(riverUI.session.active){riverUI.cancel();return;} if (panel.open) closePanel(); else if (started) settings(); return; }
      if (!started || panel.open || classPaused() || classBusy) return;
      if (key === 'j') journal(); if (key === 'i') inventory(); if (key === 'm') map(); if (key === 'r') world?.resetCamera();
    }, (x, y) => {
      if(world?.cargo.aboard||classPaused()||classBusy)return;
      if(world?.arenaCombat){if(world.arenaCombat.kind==='wild')wildUI.tap(x,y);else if(world.arenaCombat.kind==='canopy')canopyBoss.tap(x,y);else gardenDuel.tap(x,y);return;}
      const hit = world!.pick(x, y);
      if(hit.divePoint){clearInput();world!.dive.navigatePoint(hit.divePoint);return;}
      if(hit.place&&world!.dive.active){if(world!.dive.nearby()===hit.place)divingUI.interact(hit.place);else if(hit.place in divePoints)divingUI.go(hit.place as DivePointId);return;}
      if(hit.evaPoint){clearInput();world!.expedition.eva.navigatePoint(hit.evaPoint);return;}
      if(hit.place&&world!.region==='space'&&world!.expedition.outside){if(world!.expedition.eva.nearby()===hit.place)expeditionUI.interact(hit.place);else if(hit.place in evaPoints)expeditionUI.go(hit.place as EvaPointId);return;}
      if(hit.rovPoint){pressureUI.select(hit.rovPoint);return;}
      if (hit.place) {
        const p = world!.places.find(p => p.id === hit.place)!;
        if (Math.hypot(world!.position.x - p.x, world!.position.z - p.z) < world!.interactionRadius) interactAt(hit.place);
        else navigate(hit.place);
      } else if (hit.point && !world!.goTo(hit.point)) toast('Tujuan tidak dapat dicapai. Pilih jalur tanah lain.');
    },zoomBy);
    $<HTMLButtonElement>('start').disabled = false;
  } catch {
    $<HTMLButtonElement>('start').disabled = true;
    showChapterReader(document.querySelector<HTMLElement>('.welcome')!,{
      town:[...Object.values(cards),...Object.values(marketCards)],
      garden:['S05','S06'].map(id=>{const lesson=sideLessons[id as 'S05'|'S06'];return {title:lesson.title,text:lesson.reference};}),
      rimba:[...Object.values(solidCards)],river:[...Object.values(riverCards),...Object.values(pontoonCards)],
      coast:[...Object.values(coastalCards),...Object.values(pressureCards)],geopark:Object.values(geoCards),
      workshop:[...Object.values(hydraulicCards),...Object.values(energyCards),...Object.values(magnetCards),{title:'Batas model',text:magnetNote}],
      space:Object.values(spaceCards),
    });
  }
}
addEventListener('pagehide',()=>{fieldAudio.stop();rimbaSession.flush();});
document.addEventListener('visibilitychange',()=>fieldAudio.play(preferences.music&&started&&!classPaused()));
addEventListener('blur',()=>{greenhouseUI.pause(true);divingUI.suspend(true);flushMarketCarry();marketUI.suspend(true);spaceUI.suspend(true);geoparkUI.suspend(true);pontoonUI.suspend(true);solidUI.suspend(true);hydraulicUI.suspend(true);pressureUI.suspend(true);coastalUI.cancel();energyUI.suspend(true);electromagnetUI.suspend(true);rimbaSession.flush();riverUI.suspend(true);buoyancyUI.suspend(true);irrigationUI.suspend(true);});
addEventListener('focus',()=>{divingUI.suspend(false);marketUI.suspend(false);spaceUI.suspend(false);geoparkUI.suspend(false);pontoonUI.suspend(false);solidUI.suspend(false);hydraulicUI.suspend(false);pressureUI.suspend(false);energyUI.suspend(false);electromagnetUI.suspend(false);riverUI.suspend(false);buoyancyUI.suspend(false);irrigationUI.suspend(false);});
document.addEventListener('visibilitychange',()=>{classTick=performance.now();if(document.hidden&&classRun&&started&&!classBusy)persist();if(document.hidden)greenhouseUI.pause(true);divingUI.suspend(document.hidden);if(document.hidden)flushMarketCarry();marketUI.suspend(document.hidden);spaceUI.suspend(document.hidden);geoparkUI.suspend(document.hidden);pontoonUI.suspend(document.hidden);solidUI.suspend(document.hidden);hydraulicUI.suspend(document.hidden);pressureUI.suspend(document.hidden);if(document.hidden)coastalUI.cancel();energyUI.suspend(document.hidden);if(document.hidden)electromagnetUI.suspend(true);else electromagnetUI.suspend(false);if(document.hidden)rimbaSession.flush();});
// Wait for IndexedDB before enabling the start button so resume cannot race a new mission.
$<HTMLButtonElement>('start').disabled = true;
const gameReady=initialize();
const invite=new URLSearchParams(location.hash.slice(1)).get('kelas');
if (location.hash==='#guru') void lanUI.showTeacher();
else if (invite) lanUI.showJoin(invite);
