/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type MissionType = 'Expedition' | 'Colonization' | 'FederationTrade' | 'Patrol';

export interface Universe {
  id: string;
  name: string;
  description: string;
  speedMultiplier: number;
  maxPlayers: number;
  activePlayers: number;
  pvpEnabled: boolean;
  federated: boolean;
  createdDate: string;
  pingMs: number;
  economicIndex: number;
  isUserCreated?: boolean;
}

export interface Planet {
  id: string;
  name: string;
  universeId: string;
  coordinates: string; // Formatting like [Galaxy:System:Position] e.g. "3:114:5"
  temperature: number; // Celsius
  diameterKm: number;
  isCapital: boolean;
}

export interface ResourceState {
  metal: number;
  crystal: number;
  deuterium: number;
  credits: number;
  dataPoints: number;
}

export interface BuildingInfo {
  id: string;
  name: string;
  level: number;
  description: string;
  metalCostBase: number;
  crystalCostBase: number;
  multiplier: number;
  icon: string;
  category: 'production' | 'facility' | 'defense';
}

export interface ShipBlueprint {
  id: string;
  name: string;
  type: 'scout' | 'fighter' | 'frigate' | 'cruiser' | 'battleship' | 'carrier' | 'colony';
  description: string;
  metalCost: number;
  crystalCost: number;
  deuteriumCost: number;
  attackPower: number;
  shieldPower: number;
  cargoCapacity: number;
  speed: number; // Basic travel units
  count: number; // Current quantity in user's active colony
}

export interface ResearchItem {
  id: string;
  name: string;
  level: number;
  description: string;
  metalCostBase: number;
  crystalCostBase: number;
  deuteriumCostBase: number;
  multiplier: number;
  category: 'propulsion' | 'computation' | 'shielding' | 'weapons';
  unlockedAt: string;
}

export interface FleetMission {
  id: string;
  type: MissionType;
  universeId: string;
  fleet: { [shipId: string]: number };
  originPlanetId: string;
  originCoords: string;
  destinationCoords: string;
  destinationUniverseId?: string; // Federated missions traverse universes!
  startTime: number; // Epoch MS
  durationMs: number;
  status: 'transit' | 'return' | 'completed';
  progress: number; // 0 to 100
  harvestedResources?: {
    metal: number;
    crystal: number;
    deuterium: number;
    credits: number;
    dataPoints: number;
  };
  outcomeReport?: string;
}

export interface MarketOrder {
  id: string;
  type: 'buy' | 'sell';
  resource: 'metal' | 'crystal' | 'deuterium';
  amount: number;
  pricePerUnit: number;
  originUniverse: string;
  postedTime: string;
}

export interface EventStreamRecord {
  id: string;
  timestamp: string;
  universeId: string;
  aggregateId: string;
  eventType: 'COLONY_CREATED' | 'BUILDING_UPGRADED' | 'SHIP_CONSTRUCTED' | 'RESEARCH_COMPLETED' | 'MISSION_LAUNCHED' | 'FLEET_RETURNED' | 'TRADE_EXECUTED' | 'FEDERATION_SYNCED';
  commandName: string;
  payload: string; // JSON String
  processedByNode: string; // Mock Rust actor e.g. "rust_tokio_actor_04"
}
