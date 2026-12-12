import {mergeKit} from './explorerKit';
import { mergeExpedition, initialExpedition, parseExpedition, type Expedition } from './trainingArena';
import { initialFieldNotes, parseFieldNotes, type FieldNotes } from './fieldNotes';
import { spaceSideIds } from '../data/spaceSideLessons';
import { coastGeoLessonIds } from '../data/coastGeoLessons';
import { trailLessonIds } from '../data/trailLessons';
import { isSideLesson, townGardenLessonIds, type SideLessonId } from '../data/sideLessons';
import { initialSideLessons, mergeSideLesson, sideLessonRecords, type SideLessonRecords } from './sideLessonMission';
import { initialRestoration, parseRestoration, type RestorationProgress } from './restorationMission';
import { initialEnvironment, parseEnvironment, type EnvironmentProgress } from './environmentSimulation';
import { initialSeeds, parseSeeds, type SeedsProgress } from './seedsMission';
import { initialCorrosion, parseCorrosion, type CorrosionProgress } from './corrosionMission';
import { initialBodyControl, parseBodyControl, type BodyControlProgress } from './bodyControlMission';
import { initialSeparation, parseSeparation, type SeparationProgress } from './separationMission';
import { initialLighthouse, parseLighthouse, type LighthouseProgress } from './lighthouseMission';
import { initialLift, parseLift, type LiftProgress } from './liftMission';
import { initialHealth, parseHealth, type HealthProgress } from './healthMission';
import { initialCell, parseCell, type CellProgress } from './cellMission';
import { initialForestFood, parseForestFood, type ForestFoodProgress } from './forestFoodMission';
import { initialAlbum, mergeAlbum, parseAlbum, type AlbumProgress } from './albumMission';
import {initialCargo,parseCargo,type CargoProgress} from './cargoMission';
import {initialGreenhouse,parseGreenhouse,type GreenhouseProgress} from './greenhouseMission';
import {parseEconomy,importEconomy,assertCoinXP,type Economy} from './coinEconomy';
import {parseAppearance,validateOwnedAppearance,type Appearance} from './appearance';
export const BACKUP_VERSION=40 as const;
import {initialMarket,parseMarket,type MarketProgress} from './marketMission';
import {initialSpace,parseSpace,type SpaceProgress} from './spaceMission';
import {initialGeo,parseGeo,type GeoProgress} from './geoparkMission';
import {initialPontoon,parsePontoon,type PontoonProgress} from './pontoonMission';
import {initialSolid,parseSolid,type SolidProgress} from './solidMission';
import {initialHydraulic,parseHydraulic,type HydraulicProgress} from './hydraulicMission';
import {initialPressure,parsePressure,type PressureProgress} from './pressureMission';
import {initialCoastal,parseCoastal,type CoastalProgress} from './coastalMission';
import {initialEnergy,parseEnergy,type EnergyProgress} from './energyMission';
import {initialElectromagnet,parseElectromagnet,type ElectromagnetProgress} from './electromagnetMission';
import {initialWorkshop,parseWorkshop,type WorkshopProgress} from './workshopMission';
import {initialBuoyancy,parseBuoyancy,type BuoyancyProgress} from './buoyancyMission';
import { initialIrrigation,parseIrrigation,type IrrigationProgress } from './irrigationMission';
import { initialRiver, parseRiver, type RiverProgress } from './riverMission';
import { initialProgress, parseProgress, preserveProgressReward, type Progress } from './mission';
import { initialGarden, parseGarden, type GardenProgress } from './gardenMission';
import { initialRimba, parseRimba, type RimbaProgress } from './rimbaMission';
export type RegionId = 'town' | 'garden' | 'rimba' | 'river' | 'coast' | 'workshop' | 'geopark' | 'space';
export type MissionId = SideLessonId | 'M01' | 'M14' | 'W03-LOG01' | 'S13' | 'S14' | 'S15' | 'M17-E1' | 'M17-E2' | 'M17-E3' | 'S16' | 'M16-E1' | 'M16-E2' | 'M16-E3' | 'M16-E4' | 'M13' | 'M07' | 'M02' | 'M03' | 'M04' | 'M05' | 'M06' | 'M08' | 'M09' | 'M10' | 'M11' | 'M12' | 'M15' | 'M18' | 'M19' | 'M20';
export interface TravelState { region: RegionId; activeMission: MissionId; }
export interface GameState extends SideLessonRecords { expedition: Expedition; fieldNotes: FieldNotes; environment: EnvironmentProgress; economy?:Economy|null; saveRevision?:number; appearance:Appearance|null; M02:MarketProgress; M03:GreenhouseProgress; M04:CargoProgress; M05:AlbumProgress; M06:ForestFoodProgress; M08:CellProgress; M09:HealthProgress; M10:LiftProgress; M11:LighthouseProgress; M12:SeparationProgress; M15:BodyControlProgress; M18:CorrosionProgress; M19:SeedsProgress; M20:RestorationProgress; M01: Progress; M14: GardenProgress; Rimba: RimbaProgress; S13: RiverProgress; S14:BuoyancyProgress; S15:IrrigationProgress; M17E1:WorkshopProgress; M17E2:ElectromagnetProgress; M17E3:EnergyProgress; S16:CoastalProgress; M16E1:PressureProgress; M16E2:HydraulicProgress; M16E3:SolidProgress; M07:SpaceProgress; M13:GeoProgress; M16E4:PontoonProgress; world: TravelState; }
export interface Backup { expedition?: Expedition; fieldNotes: FieldNotes; environment: EnvironmentProgress; version: typeof BACKUP_VERSION; economy:Economy|null; appearance:Appearance|null; missions: SideLessonRecords & { M01: Progress; M14: GardenProgress; 'W03-LOG01':RimbaProgress; S13: RiverProgress; S14:BuoyancyProgress; S15:IrrigationProgress; 'M17-E1':WorkshopProgress; 'M17-E2':ElectromagnetProgress; 'M17-E3':EnergyProgress; S16:CoastalProgress; 'M16-E1':PressureProgress; 'M16-E2':HydraulicProgress; 'M16-E3':SolidProgress; 'M16-E4':PontoonProgress; M13:GeoProgress; M07:SpaceProgress; M02:MarketProgress; M03:GreenhouseProgress; M04:CargoProgress; M05:AlbumProgress; M06:ForestFoodProgress; M08:CellProgress; M09:HealthProgress; M10:LiftProgress; M11:LighthouseProgress; M12:SeparationProgress; M15:BodyControlProgress; M18:CorrosionProgress; M19:SeedsProgress; M20:RestorationProgress }; world: TravelState; }
export const initialGame = (): GameState => ({ ...initialSideLessons(), expedition:initialExpedition(), fieldNotes:initialFieldNotes(), environment:initialEnvironment(), appearance:null, M02:initialMarket(), M03:initialGreenhouse(), M04:initialCargo(), M05:initialAlbum(), M06:initialForestFood(), M08:initialCell(), M09:initialHealth(), M10:initialLift(), M11:initialLighthouse(), M12:initialSeparation(), M15:initialBodyControl(), M18:initialCorrosion(), M19:initialSeeds(), M20:initialRestoration(), M01: initialProgress(), M14: initialGarden(), Rimba:initialRimba(), S13:initialRiver(), S14:initialBuoyancy(), S15:initialIrrigation(), M17E1:initialWorkshop(), M17E2:initialElectromagnet(), M17E3:initialEnergy(), S16:initialCoastal(), M16E1:initialPressure(), M16E2:initialHydraulic(), M16E3:initialSolid(), M16E4:initialPontoon(), M13:initialGeo(), M07:initialSpace(), world: { region: 'town', activeMission: 'M01' } });
export function parseTravel(raw: unknown): TravelState {
  if (!raw || typeof raw !== 'object') throw new Error('Keadaan wilayah tidak valid.');
  const w = raw as TravelState;
  if (!['town', 'garden','rimba','river','coast','workshop','geopark','space'].includes(w.region) || (!isSideLesson(w.activeMission) && !['M01', 'M14','W03-LOG01','S13','S14','S15','M17-E1','M17-E2','M17-E3','S16','M16-E1','M16-E2','M16-E3','M16-E4','M13','M07','M02','M03','M04','M05','M06','M08','M09','M10','M11','M12','M15','M18','M19','M20'].includes(w.activeMission))) throw new Error('Keadaan wilayah tidak valid.');
  return { region: w.region, activeMission: w.activeMission };
}
export function makeBackup(p: GameState): Backup { return structuredClone<Backup>({ version: BACKUP_VERSION, expedition:parseExpedition(p.expedition), fieldNotes:p.fieldNotes, environment: p.environment, economy:p.economy?parseEconomy(p.economy):null, appearance:p.appearance??null, missions: { ...sideLessonRecords(p), M01: p.M01, M14: p.M14, 'W03-LOG01':p.Rimba, S13:p.S13, S14:p.S14, S15:p.S15, 'M17-E1':p.M17E1,'M17-E2':p.M17E2,'M17-E3':p.M17E3, S16:p.S16, 'M16-E1':p.M16E1, 'M16-E2':p.M16E2, 'M16-E3':p.M16E3, 'M16-E4':p.M16E4, M13:p.M13, M07:p.M07, M02:p.M02, M03:p.M03, M04:p.M04, M05:p.M05, M06:p.M06, M08:p.M08, M09:p.M09, M10:p.M10, M11:p.M11, M12:p.M12, M15:p.M15, M18:p.M18, M19:p.M19, M20:p.M20 }, world: p.world }); }
export function importBackup(raw: unknown, current: GameState, options:{replaceProfile?:boolean}={}): { game: GameState; scope: 'M01' | 'both' | 'three' | 'four' | 'five' | 'six' | 'seven' | 'eight' | 'nine' | 'ten' | 'eleven' | 'twelve' | 'thirteen' | 'fourteen' | 'fifteen' | 'sixteen' | 'all' } {
  if (!raw || typeof raw !== 'object') throw new Error('Berkas bukan cadangan Jelajah Sains.');
  const b = raw as {version:number;missions?:Record<string,unknown>;world:unknown;expedition?:unknown;fieldNotes?:unknown;environment?:unknown;appearance?:unknown;economy?:unknown};
  if (b.version === 1) return { game: { ...structuredClone(current), M01: preserveProgressReward(parseProgress(raw),current.M01) }, scope: 'M01' };
  if (![2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,BACKUP_VERSION].includes(b.version) || !b.missions) throw new Error('Format atau versi cadangan tidak didukung.');
  if(b.version>=19&&options.replaceProfile&&b.economy!==null){const restored=parseEconomy(b.economy);if(current.economy&&restored.profileId!==current.economy.profileId)current=initialGame();}
  if(b.version>=19&&b.economy!==null)assertCoinXP(parseEconomy(b.economy),b.missions);
  const garden = parseGarden(b.missions.M14);
  if (current.M14.reward === 100) {
    garden.reward = 100; garden.firstCompletedAt = current.M14.firstCompletedAt;
    garden.accepted = true; garden.supplies = true; garden.sources = { needs: true, fair: true };
  }
  const rimba=b.version>=3?parseRimba(b.missions['W03-LOG01']):structuredClone(current.Rimba);
  if(current.Rimba.reward===100){rimba.reward=100;rimba.firstCompletedAt=current.Rimba.firstCompletedAt;}
  const river=b.version>=4?parseRiver(b.missions.S13):structuredClone(current.S13);
  if(current.S13.reward===50){river.reward=50;river.firstCompletedAt=current.S13.firstCompletedAt;}
  const buoyancy=b.version>=5?parseBuoyancy(b.missions.S14):structuredClone(current.S14);if(current.S14.reward===50){buoyancy.reward=50;buoyancy.firstCompletedAt=current.S14.firstCompletedAt;}
  const irrigation=b.version>=6?parseIrrigation(b.missions.S15):structuredClone(current.S15);if(current.S15.reward===50){irrigation.reward=50;irrigation.firstCompletedAt=current.S15.firstCompletedAt;}
  const workshop=b.version>=7?parseWorkshop(b.missions['M17-E1']):structuredClone(current.M17E1);
  if(current.M17E1.reward===50&&workshop.reward===0){workshop.reward=50;workshop.firstCompletedAt=current.M17E1.firstCompletedAt;workshop.rewardProof=structuredClone(current.M17E1.rewardProof);workshop.epoch=Math.max(workshop.epoch,current.M17E1.epoch,1);workshop.revision=workshop.epoch+workshop.history.length;}
  const magnet=b.version>=8?parseElectromagnet(b.missions['M17-E2']):structuredClone(current.M17E2);
  if(current.M17E2.reward===50&&magnet.reward===0){magnet.reward=50;magnet.firstCompletedAt=current.M17E2.firstCompletedAt;magnet.rewardProof=structuredClone(current.M17E2.rewardProof);magnet.epoch=Math.max(magnet.epoch,current.M17E2.epoch,1);magnet.revision=magnet.epoch+magnet.history.length;}
  const energy=b.version>=9?parseEnergy(b.missions['M17-E3']):structuredClone(current.M17E3);
  if(current.M17E3.reward===50&&energy.reward===0){energy.reward=50;energy.firstCompletedAt=current.M17E3.firstCompletedAt;energy.rewardProof=structuredClone(current.M17E3.rewardProof);energy.epoch=Math.max(energy.epoch,current.M17E3.epoch,1);energy.revision=energy.epoch+energy.history.length;}
  const coast=b.version>=10?parseCoastal(b.missions.S16):structuredClone(current.S16);
  if(current.S16.reward===50&&coast.reward===0){coast.reward=50;coast.firstCompletedAt=current.S16.firstCompletedAt;coast.rewardProof=structuredClone(current.S16.rewardProof);coast.epoch=Math.max(coast.epoch,current.S16.epoch,1);coast.revision=coast.epoch+coast.history.length;}
  const pressure=b.version>=11?parsePressure(b.missions['M16-E1']):structuredClone(current.M16E1);
  if(current.M16E1.reward===50&&pressure.reward===0){pressure.reward=50;pressure.firstCompletedAt=current.M16E1.firstCompletedAt;pressure.rewardProof=structuredClone(current.M16E1.rewardProof);pressure.epoch=Math.max(pressure.epoch,current.M16E1.epoch,1);pressure.revision=pressure.epoch+pressure.history.length;}
  const hydraulic=b.version>=12?parseHydraulic(b.missions['M16-E2']):structuredClone(current.M16E2);
  if(current.M16E2.reward===50&&hydraulic.reward===0){hydraulic.reward=50;hydraulic.firstCompletedAt=current.M16E2.firstCompletedAt;hydraulic.rewardProof=structuredClone(current.M16E2.rewardProof);hydraulic.epoch=Math.max(hydraulic.epoch,current.M16E2.epoch,1);hydraulic.revision=hydraulic.epoch+hydraulic.history.length;}
  const solid=b.version>=13?parseSolid(b.missions['M16-E3']):structuredClone(current.M16E3);
  if(current.M16E3.reward===50&&solid.reward===0){solid.reward=50;solid.firstCompletedAt=current.M16E3.firstCompletedAt;solid.rewardProof=structuredClone(current.M16E3.rewardProof);solid.epoch=Math.max(solid.epoch,current.M16E3.epoch,1);solid.revision=solid.epoch+solid.history.length;}
  const pontoon=b.version>=14?parsePontoon(b.missions['M16-E4']):structuredClone(current.M16E4);
  if(current.M16E4.reward===50&&pontoon.reward===0){pontoon.reward=50;pontoon.firstCompletedAt=current.M16E4.firstCompletedAt;pontoon.rewardProof=structuredClone(current.M16E4.rewardProof);pontoon.epoch=Math.max(pontoon.epoch,current.M16E4.epoch,1);pontoon.revision=pontoon.epoch+pontoon.history.length;}
  const geo=b.version>=15?parseGeo(b.missions.M13):structuredClone(current.M13);
  if(current.M13.reward===100&&geo.reward===0){geo.reward=100;geo.firstCompletedAt=current.M13.firstCompletedAt;geo.rewardProof=structuredClone(current.M13.rewardProof);geo.epoch=Math.max(geo.epoch,current.M13.epoch,1);geo.revision=geo.epoch+geo.history.length;}
  const space=b.version>=16?parseSpace(b.missions.M07):structuredClone(current.M07);
  if(current.M07.reward===100&&space.reward===0){space.reward=100;space.firstCompletedAt=current.M07.firstCompletedAt;space.rewardProof=structuredClone(current.M07.rewardProof);space.epoch=Math.max(space.epoch,current.M07.epoch,1);space.revision=space.epoch+space.history.length;}
  const market=b.version>=17?parseMarket(b.missions.M02):structuredClone(current.M02);
  if(current.M02.reward===100&&market.reward===0){market.reward=100;market.firstCompletedAt=current.M02.firstCompletedAt;market.rewardProof=structuredClone(current.M02.rewardProof);market.epoch=Math.max(market.epoch,current.M02.epoch,1);market.revision=market.epoch+market.history.length;}
  const greenhouse=b.version>=21?parseGreenhouse(b.missions.M03):structuredClone(current.M03);
  if(current.M03.reward===100&&greenhouse.reward===0){
    greenhouse.reward=100;greenhouse.firstCompletedAt=current.M03.firstCompletedAt;greenhouse.rewardProof=structuredClone(current.M03.rewardProof);
  }
  const cargo=b.version>=22?parseCargo(b.missions.M04):structuredClone(current.M04);
  if(current.M04.reward===100&&cargo.reward===0){
    cargo.reward=100;cargo.firstCompletedAt=current.M04.firstCompletedAt;cargo.rewardProof=structuredClone(current.M04.rewardProof);
  }
  const album = b.version >= 23 ? mergeAlbum(current.M05, parseAlbum(b.missions.M05)) : structuredClone(current.M05);
  const incomingFood = b.version >= 25 ? parseForestFood(b.missions.M06) : current.M06;
  const food = current.M06.completed && !incomingFood.completed ? current.M06 : incomingFood;
  const incomingCell = b.version >= 26 ? parseCell(b.missions.M08) : current.M08;
  const cell = current.M08.completed && !incomingCell.completed ? current.M08 : incomingCell;
  const incomingHealth = b.version >= 27 ? parseHealth(b.missions.M09) : current.M09;
  const health = current.M09.completed && !incomingHealth.completed ? current.M09 : incomingHealth;
  const incomingLift = b.version >= 28 ? parseLift(b.missions.M10) : current.M10;
  const lift = current.M10.completed && !incomingLift.completed ? current.M10 : incomingLift;
  const incomingLighthouse = b.version >= 29 ? parseLighthouse(b.missions.M11) : current.M11;
  const lighthouse = current.M11.completed && !incomingLighthouse.completed ? current.M11 : incomingLighthouse;
  const incomingSeparation = b.version >= 30 ? parseSeparation(b.missions.M12) : current.M12;
  const separation = current.M12.completed && !incomingSeparation.completed ? current.M12 : incomingSeparation;
  const incomingBodyControl = b.version >= 31 ? parseBodyControl(b.missions.M15) : current.M15;
  const bodyControl = current.M15.completed && !incomingBodyControl.completed ? current.M15 : incomingBodyControl;
  const incomingCorrosion = b.version >= 32 ? parseCorrosion(b.missions.M18) : current.M18;
  const corrosion = current.M18.completed && !incomingCorrosion.completed ? current.M18 : incomingCorrosion;
  const incomingSeeds = b.version >= 33 ? parseSeeds(b.missions.M19) : current.M19;
  const seeds = current.M19.completed && !incomingSeeds.completed ? current.M19 : incomingSeeds;
  const incomingRestoration = b.version >= 35 ? parseRestoration(b.missions.M20) : current.M20;
  const restoration = current.M20.completed && !incomingRestoration.completed ? current.M20 : incomingRestoration;
  const environment = b.version >= 34 ? parseEnvironment(b.environment) : parseEnvironment(current.environment);
  const side = sideLessonRecords(current);
  if (b.version >= 36) for (const id of townGardenLessonIds) side[id] = mergeSideLesson(b.missions[id], side[id]);
  if (b.version >= 37) for (const id of trailLessonIds) side[id] = mergeSideLesson(b.missions[id], side[id]);
  if (b.version >= 38) for (const id of coastGeoLessonIds) side[id] = mergeSideLesson(b.missions[id], side[id]);
  if (b.version >= 39) for (const id of spaceSideIds) side[id] = mergeSideLesson(b.missions[id], side[id]);
  const economy=importEconomy(current.economy,b.version>=19?(b.economy===null?null:parseEconomy(b.economy)):null,options.replaceProfile);
  const expedition = b.version >= 40 && b.expedition !== undefined
    ? mergeExpedition(current.expedition, parseExpedition(b.expedition))
    : current.expedition;
  const fieldNotes = b.version>=40 ? mergeKit(current.fieldNotes,parseFieldNotes(b.fieldNotes,economy?.owned,expedition)) :
    structuredClone(current.fieldNotes);
  return { game: { ...structuredClone(side), expedition:{...expedition}, fieldNotes, environment, ...(economy?{economy}:{}), appearance:b.version>=18&&b.appearance!=null?(b.version>=20?validateOwnedAppearance(b.appearance,economy?.owned??[],current.appearance??undefined):parseAppearance(b.appearance,current.appearance??undefined,economy?.owned??[])):current.appearance?parseAppearance(current.appearance,current.appearance,economy?.owned??[]):null, M02:parseMarket(market), M03:parseGreenhouse(greenhouse), M04:parseCargo(cargo), M05:parseAlbum(album), M06:parseForestFood(food), M08:parseCell(cell), M09:parseHealth(health), M10:parseLift(lift), M11:parseLighthouse(lighthouse), M12:parseSeparation(separation), M15:parseBodyControl(bodyControl), M18:parseCorrosion(corrosion), M19:parseSeeds(seeds), M20:parseRestoration(restoration), M01: preserveProgressReward(parseProgress(b.missions.M01),current.M01), M14: parseGarden(garden), Rimba:parseRimba(rimba), S13:parseRiver(river), S14:parseBuoyancy(buoyancy), S15:parseIrrigation(irrigation), M17E1:parseWorkshop(workshop), M17E2:parseElectromagnet(magnet), M17E3:parseEnergy(energy), S16:parseCoastal(coast), M16E1:parsePressure(pressure), M16E2:parseHydraulic(hydraulic), M16E3:parseSolid(solid), M16E4:parsePontoon(pontoon), M13:parseGeo(geo), M07:parseSpace(space), world: parseTravel(b.world) }, scope: b.version===2?'both':b.version===3?'three':b.version===4?'four':b.version===5?'five':b.version===6?'six':b.version===7?'seven':b.version===8?'eight':b.version===9?'nine':b.version===10?'ten':b.version===11?'eleven':b.version===12?'twelve':b.version===13?'thirteen':b.version===14?'fourteen':b.version===15?'fifteen':b.version===16?'sixteen':'all' };
}
