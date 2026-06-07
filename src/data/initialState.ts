/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Universe, BuildingInfo, ResearchItem, ShipBlueprint, MarketOrder, EventStreamRecord } from '../types';

export const INITIAL_UNIVERSES: Universe[] = [
  {
    id: 'universe-alpha',
    name: 'Universe Alpha',
    description: 'The ancient capital core. Medium speed, balance economy, fully federated, standard PvP rules.',
    speedMultiplier: 1,
    maxPlayers: 15000,
    activePlayers: 4852,
    pvpEnabled: true,
    federated: true,
    createdDate: '2024-01-12',
    pingMs: 42,
    economicIndex: 1.05
  },
  {
    id: 'universe-beta',
    name: 'Universe Beta',
    description: 'Wild frontiers. High speed multiplier, extreme PvP activity, custom tech structures, isolated.',
    speedMultiplier: 5,
    maxPlayers: 8000,
    activePlayers: 6112,
    pvpEnabled: true,
    federated: false,
    createdDate: '2025-05-18',
    pingMs: 98,
    economicIndex: 1.48
  },
  {
    id: 'universe-gamma',
    name: 'Universe Gamma',
    description: 'The Research Hub. Ultra-high tick rates, peaceful non-aggression treaties, high data-point bonuses.',
    speedMultiplier: 10,
    maxPlayers: 20000,
    activePlayers: 12403,
    pvpEnabled: false,
    federated: true,
    createdDate: '2025-11-20',
    pingMs: 31,
    economicIndex: 0.92
  }
];

export const INITIAL_BUILDINGS: BuildingInfo[] = [
  {
    id: 'metal_mine',
    name: 'Metal Mine',
    level: 1,
    description: 'Drills deep into the crust of the planet to harvest basic iron ores and heavy elements used in hulls and structural frames.',
    metalCostBase: 60,
    crystalCostBase: 15,
    multiplier: 1.5,
    icon: 'Pickaxe',
    category: 'production'
  },
  {
    id: 'crystal_synthesizer',
    name: 'Crystal Synthesizer',
    level: 1,
    description: 'Synthesizes high-grade composite crystals essential for microchips, shield lasers, solar lenses, and advanced propulsion.',
    metalCostBase: 48,
    crystalCostBase: 24,
    multiplier: 1.6,
    icon: 'Gem',
    category: 'production'
  },
  {
    id: 'deuterium_extractor',
    name: 'Deuterium Extractor',
    level: 0,
    description: 'Expels Deuterium isotopes from deep geological reserves. Crucial fluid used to power reactor engines and long-range fleet movements.',
    metalCostBase: 225,
    crystalCostBase: 75,
    multiplier: 1.5,
    icon: 'Droplet',
    category: 'production'
  },
  {
    id: 'solar_power_array',
    name: 'Solar Power Array',
    level: 1,
    description: 'Deploys colossal solar capture boards. Generates power to sustain basic planetary processing mines under extreme load.',
    metalCostBase: 75,
    crystalCostBase: 30,
    multiplier: 1.3,
    icon: 'Sun',
    category: 'production'
  },
  {
    id: 'quantum_research_node',
    name: 'Quantum Research Node',
    level: 1,
    description: 'Processes large datasets and connects to the inter-universe information cloud to develop technological blueprints and data points.',
    metalCostBase: 240,
    crystalCostBase: 400,
    multiplier: 1.8,
    icon: 'Cpu',
    category: 'facility'
  },
  {
    id: 'interstellar_shipyard',
    name: 'Interstellar Shipyard',
    level: 0,
    description: 'Heavy orbital scaffolding and robotics systems to fabricate vessels. Each level speeds up production and unlocks larger vessel templates.',
    metalCostBase: 400,
    crystalCostBase: 200,
    multiplier: 1.6,
    icon: 'Wrench',
    category: 'facility'
  },
  {
    id: 'photon_shield_cannon',
    name: 'Photon Shield Cannon',
    level: 0,
    description: 'Orbital energy pulse cannons capable of defending the colony from incoming space pirates and rival universe invaders.',
    metalCostBase: 2000,
    crystalCostBase: 600,
    multiplier: 1.7,
    icon: 'ShieldAlert',
    category: 'defense'
  }
];

export const INITIAL_RESEARCH: ResearchItem[] = [
  {
    id: 'quantum_propulsion',
    name: 'Quantum Propulsion',
    level: 0,
    description: 'Manipulates space-time folds to speed up spacecraft travel. Cuts interstellar transit duration by 10% per level.',
    metalCostBase: 400,
    crystalCostBase: 400,
    deuteriumCostBase: 200,
    multiplier: 2.0,
    category: 'propulsion',
    unlockedAt: 'Propulsion Laboratory'
  },
  {
    id: 'ai_swarm_networks',
    name: 'AI Swarm Networks',
    level: 0,
    description: 'Self-organizing neural fleets. Boosts automatic combat command speeds and unlocks carrier fleet operations.',
    metalCostBase: 800,
    crystalCostBase: 1200,
    deuteriumCostBase: 600,
    multiplier: 1.8,
    category: 'computation',
    unlockedAt: 'Cognitive Computing Node'
  },
  {
    id: 'deflector_shields',
    name: 'Deflector Shields',
    level: 0,
    description: 'Covers ships and orbital structures in magnetic plasma shielding, mitigating direct kinetics and particle damage by 12% per level.',
    metalCostBase: 1000,
    crystalCostBase: 600,
    deuteriumCostBase: 100,
    multiplier: 1.9,
    category: 'shielding',
    unlockedAt: 'Magnetosphere Grid'
  },
  {
    id: 'graviton_lasers',
    name: 'Graviton Lasers',
    level: 0,
    description: 'Weaponizes gravity anomalies for heavy orbital cannons. Boosts attack power of cruiser and battleship combat classes by 15% per level.',
    metalCostBase: 1500,
    crystalCostBase: 1000,
    deuteriumCostBase: 800,
    multiplier: 2.2,
    category: 'weapons',
    unlockedAt: 'Gravitational Singularity Core'
  }
];

export const INITIAL_SHIPS: ShipBlueprint[] = [
  {
    id: 'scout_drone',
    name: 'Scout Drone',
    type: 'scout',
    description: 'Ultra-light, warp-capable surveyor equipped with deep space radio radar. Ideal for quick expeditions and pathfinding.',
    metalCost: 80,
    crystalCost: 40,
    deuteriumCost: 10,
    attackPower: 5,
    shieldPower: 2,
    cargoCapacity: 150,
    speed: 1000,
    count: 2
  },
  {
    id: 'rogue_interceptor',
    name: 'Rogue Interceptor',
    type: 'fighter',
    description: 'Light assault fighter armed with high-frequency ion cannons optimized for swift dogfights and defensive patrols.',
    metalCost: 180,
    crystalCost: 90,
    deuteriumCost: 30,
    attackPower: 35,
    shieldPower: 15,
    cargoCapacity: 50,
    speed: 1500,
    count: 0
  },
  {
    id: 'obsidian_frigate',
    name: 'Obsidian Frigate',
    type: 'frigate',
    description: 'An armed mid-sized patrol frigate. Delivers high hull survivability and excellent shields against asteroid raiders.',
    metalCost: 800,
    crystalCost: 400,
    deuteriumCost: 150,
    attackPower: 120,
    shieldPower: 80,
    cargoCapacity: 500,
    speed: 800,
    count: 0
  },
  {
    id: 'sovereign_battleship',
    name: 'Sovereign Battleship',
    type: 'battleship',
    description: 'Heavy capital ship with thermal laser rows and armor-alloy hulls. Designed to break through planetary perimeter defense laser systems.',
    metalCost: 6000,
    crystalCost: 3000,
    deuteriumCost: 1200,
    attackPower: 1200,
    shieldPower: 850,
    cargoCapacity: 2500,
    speed: 400,
    count: 0
  },
  {
    id: 'colonial_ark',
    name: 'Colonial Ark',
    type: 'colony',
    description: 'Giant self-sustaining vessel containing colony pods, biospheres, and factories. Expends itself entirely upon seeding new planets.',
    metalCost: 5000,
    crystalCost: 8000,
    deuteriumCost: 2000,
    attackPower: 0,
    shieldPower: 100,
    cargoCapacity: 75000,
    speed: 250,
    count: 1
  }
];

export const INITIAL_MARKET_ORDERS: MarketOrder[] = [
  {
    id: 'order-1',
    type: 'sell',
    resource: 'metal',
    amount: 12000,
    pricePerUnit: 0.15,
    originUniverse: 'Universe Alpha',
    postedTime: '2 mins ago'
  },
  {
    id: 'order-2',
    type: 'buy',
    resource: 'crystal',
    amount: 5000,
    pricePerUnit: 0.45,
    originUniverse: 'Universe Alpha',
    postedTime: '5 mins ago'
  },
  {
    id: 'order-3',
    type: 'sell',
    resource: 'deuterium',
    amount: 8000,
    pricePerUnit: 0.85,
    originUniverse: 'Universe Gamma',
    postedTime: '12 mins ago'
  },
  {
    id: 'order-4',
    type: 'sell',
    resource: 'metal',
    amount: 45000,
    pricePerUnit: 0.12,
    originUniverse: 'Universe Gamma',
    postedTime: '20 mins ago'
  },
  {
    id: 'order-5',
    type: 'buy',
    resource: 'deuterium',
    amount: 15000,
    pricePerUnit: 0.90,
    originUniverse: 'Universe Beta',
    postedTime: '31 mins ago'
  }
];

export const SEED_EVENTS: EventStreamRecord[] = [
  {
    id: 'evt-001',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    universeId: 'universe-alpha',
    aggregateId: 'colony-capital',
    eventType: 'COLONY_CREATED',
    commandName: 'InitializeSovereignCapital',
    payload: JSON.stringify({ name: 'Nova Earth', coordinate: '1:44:3', initialMetal: 1000, initialCrystal: 800 }),
    processedByNode: 'rust_axum_executor_1a'
  },
  {
    id: 'evt-002',
    timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
    universeId: 'universe-alpha',
    aggregateId: 'colony-capital',
    eventType: 'BUILDING_UPGRADED',
    commandName: 'BuildStructureUp',
    payload: JSON.stringify({ structureId: 'metal_mine', levelCompleted: 1, elapsedSeconds: 45 }),
    processedByNode: 'rust_axum_executor_1a'
  },
  {
    id: 'evt-003',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    universeId: 'universe-alpha',
    aggregateId: 'expedition-survey-12',
    eventType: 'MISSION_LAUNCHED',
    commandName: 'DispatchFleetMission',
    payload: JSON.stringify({ fleet: { scout_drone: 2 }, destination: '1:44:EXP', durationSec: 900 }),
    processedByNode: 'rust_tokio_scheduler'
  },
  {
    id: 'evt-004',
    timestamp: new Date().toISOString(),
    universeId: 'universe-alpha',
    aggregateId: 'federation-consensus',
    eventType: 'FEDERATION_SYNCED',
    commandName: 'ConsensusFederationLedger',
    payload: JSON.stringify({ synchronizedNodesCount: 12, transactionHash: '0x9a3f...d49c' }),
    processedByNode: 'rust_federation_actor_core'
  }
];
