/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Universe, ResourceState, BuildingInfo, ResearchItem, ShipBlueprint, FleetMission, MarketOrder, EventStreamRecord } from './types';
import {
  INITIAL_UNIVERSES,
  INITIAL_BUILDINGS,
  INITIAL_RESEARCH,
  INITIAL_SHIPS,
  INITIAL_MARKET_ORDERS,
  SEED_EVENTS
} from './data/initialState';
import NetworkTopology from './components/NetworkTopology';
import FederationDirectory from './components/FederationDirectory';
import EmpireHub from './components/EmpireHub';
import ShipyardHub from './components/ShipyardHub';
import MarketHub from './components/MarketHub';
import RustEngineVisualizer from './components/RustEngineVisualizer';

// Lucide icon imports
import {
  Layers,
  Pickaxe,
  Gem,
  Droplet,
  CircleDollarSign,
  Cpu,
  Boxes,
  Compass,
  ArrowLeftRight,
  MonitorCheck,
  Zap,
  BookOpen
} from 'lucide-react';

export default function App() {
  // Navigation Tabs State: 'colony' | 'shipyard' | 'market' | 'federation' | 'rust_engine'
  const [activeTab, setActiveTab] = useState<'colony' | 'shipyard' | 'market' | 'federation' | 'rust_engine'>('colony');

  // Load state from local storage or defaults
  const [universes, setUniverses] = useState<Universe[]>(() => {
    const saved = localStorage.getItem('gc_universes');
    return saved ? JSON.parse(saved) : INITIAL_UNIVERSES;
  });

  const [activeUniverseId, setActiveUniverseId] = useState<string>(() => {
    const saved = localStorage.getItem('gc_active_universe_id');
    return saved || 'universe-alpha';
  });

  const [resources, setResources] = useState<ResourceState>(() => {
    const saved = localStorage.getItem('gc_resources');
    if (saved) return JSON.parse(saved);
    return {
      metal: 1200,
      crystal: 800,
      deuterium: 200,
      credits: 500,
      dataPoints: 100
    };
  });

  const [buildings, setBuildings] = useState<BuildingInfo[]>(() => {
    const saved = localStorage.getItem('gc_buildings');
    return saved ? JSON.parse(saved) : INITIAL_BUILDINGS;
  });

  const [research, setResearch] = useState<ResearchItem[]>(() => {
    const saved = localStorage.getItem('gc_research');
    return saved ? JSON.parse(saved) : INITIAL_RESEARCH;
  });

  const [ships, setShips] = useState<ShipBlueprint[]>(() => {
    const saved = localStorage.getItem('gc_ships');
    return saved ? JSON.parse(saved) : INITIAL_SHIPS;
  });

  const [missions, setMissions] = useState<FleetMission[]>(() => {
    const saved = localStorage.getItem('gc_missions');
    return saved ? JSON.parse(saved) : [];
  });

  const [marketOrders, setMarketOrders] = useState<MarketOrder[]>(() => {
    const saved = localStorage.getItem('gc_market_orders');
    return saved ? JSON.parse(saved) : INITIAL_MARKET_ORDERS;
  });

  const [eventStream, setEventStream] = useState<EventStreamRecord[]>(() => {
    const saved = localStorage.getItem('gc_event_stream');
    return saved ? JSON.parse(saved) : SEED_EVENTS;
  });

  const [isInstantBuild, setIsInstantBuild] = useState<boolean>(false);

  // Sync state to local storage on changes
  useEffect(() => {
    localStorage.setItem('gc_universes', JSON.stringify(universes));
  }, [universes]);

  useEffect(() => {
    localStorage.setItem('gc_active_universe_id', activeUniverseId);
  }, [activeUniverseId]);

  useEffect(() => {
    localStorage.setItem('gc_resources', JSON.stringify(resources));
  }, [resources]);

  useEffect(() => {
    localStorage.setItem('gc_buildings', JSON.stringify(buildings));
  }, [buildings]);

  useEffect(() => {
    localStorage.setItem('gc_research', JSON.stringify(research));
  }, [research]);

  useEffect(() => {
    localStorage.setItem('gc_ships', JSON.stringify(ships));
  }, [ships]);

  useEffect(() => {
    localStorage.setItem('gc_missions', JSON.stringify(missions));
  }, [missions]);

  useEffect(() => {
    localStorage.setItem('gc_market_orders', JSON.stringify(marketOrders));
  }, [marketOrders]);

  useEffect(() => {
    localStorage.setItem('gc_event_stream', JSON.stringify(eventStream));
  }, [eventStream]);

  // Extract selected active universe params
  const activeUniverse = universes.find(u => u.id === activeUniverseId) || universes[0];

  // Helper function to append and verify secure Rust postgreSQL event log
  const addEventLog = (
    eventType: EventStreamRecord['eventType'],
    commandName: string,
    payload: any
  ) => {
    const newRecord: EventStreamRecord = {
      id: `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      universeId: activeUniverseId,
      aggregateId: 'colony-capital',
      eventType,
      commandName,
      payload: JSON.stringify(payload),
      processedByNode: `rust_axum_executor_${Math.random() > 0.5 ? '1a' : '3f'}`
    };
    setEventStream(prev => [newRecord, ...prev].slice(0, 50));
  };

  // Upgrades a building and triggers events logs
  const handleUpgradeBuilding = (buildingId: string) => {
    const buildingIndex = buildings.findIndex(b => b.id === buildingId);
    if (buildingIndex === -1) return;

    const b = buildings[buildingIndex];
    // Cost formula
    const factor = Math.pow(b.multiplier, b.level);
    const mCost = Math.round(b.metalCostBase * factor);
    const cCost = Math.round(b.crystalCostBase * factor);

    if (resources.metal < mCost || resources.crystal < cCost) return;

    // Deduct resources
    setResources(prev => ({
      ...prev,
      metal: prev.metal - mCost,
      crystal: prev.crystal - cCost
    }));

    // Update level
    const updated = [...buildings];
    updated[buildingIndex] = { ...b, level: b.level + 1 };
    setBuildings(updated);

    // Logging event
    addEventLog('BUILDING_UPGRADED', 'BuildStructureUp', {
      structureId: buildingId,
      levelCompleted: b.level + 1,
      metalCost: mCost,
      crystalCost: cCost
    });
  };

  // Upgrades technological research levels
  const handleUpgradeResearch = (researchId: string) => {
    const index = research.findIndex(r => r.id === researchId);
    if (index === -1) return;

    const r = research[index];
    const factor = Math.pow(r.multiplier, r.level);
    const mCost = Math.round(r.metalCostBase * factor);
    const cCost = Math.round(r.crystalCostBase * factor);
    const dCost = Math.round(r.deuteriumCostBase * factor);

    if (resources.metal < mCost || resources.crystal < cCost || resources.deuterium < dCost) return;

    setResources(prev => ({
      ...prev,
      metal: prev.metal - mCost,
      crystal: prev.crystal - cCost,
      deuterium: prev.deuterium - dCost
    }));

    const updated = [...research];
    updated[index] = { ...r, level: r.level + 1 };
    setResearch(updated);

    addEventLog('RESEARCH_COMPLETED', 'ResearchTechUp', {
      techId: researchId,
      levelCompleted: r.level + 1,
      metalCost: mCost,
      crystalCost: cCost,
      deuteriumCost: dCost
    });
  };

  // Fabricates spaceships inside local shipyard storage
  const handleBuildShip = (shipId: string, count: number) => {
    const index = ships.findIndex(s => s.id === shipId);
    if (index === -1 || count <= 0) return;

    const ship = ships[index];
    const totalMetal = ship.metalCost * count;
    const totalCrystal = ship.crystalCost * count;
    const totalDeuterium = ship.deuteriumCost * count;

    if (resources.metal < totalMetal || resources.crystal < totalCrystal || resources.deuterium < totalDeuterium) return;

    // Deduct and increment counts
    setResources(prev => ({
      ...prev,
      metal: prev.metal - totalMetal,
      crystal: prev.crystal - totalCrystal,
      deuterium: prev.deuterium - totalDeuterium
    }));

    const updated = [...ships];
    updated[index] = { ...ship, count: ship.count + count };
    setShips(updated);

    addEventLog('SHIP_CONSTRUCTED', 'FabricateShipHulls', {
      blueprintId: shipId,
      quantityBuilt: count,
      metalCost: totalMetal,
      crystalCost: totalCrystal,
      deuteriumCost: totalDeuterium
    });
  };

  // Adds a newly deployed universe to directories
  const handleLaunchUniverse = (newUni: Universe) => {
    setUniverses(prev => [newUni, ...prev]);
    setActiveUniverseId(newUni.id);
  };

  // Launches an active FTL fleet path run
  const handleLaunchMission = (newMission: FleetMission) => {
    // Deduct assigned vessels from player counts inventory
    const updatedShips = ships.map(s => {
      const assigned = newMission.fleet[s.id] || 0;
      return { ...s, count: Math.max(0, s.count - assigned) };
    });

    setShips(updatedShips);
    setMissions(prev => [...prev, newMission]);

    addEventLog('MISSION_LAUNCHED', 'DispatchFleetMission', {
      missionId: newMission.id,
      missionType: newMission.type,
      destination: newMission.destinationCoords,
      scheduledWarpDuration: Math.round(newMission.durationMs / 1000)
    });
  };

  // Fast forwards time or speeds up flight transits
  const handleAccelerateMission = (id: string) => {
    setMissions(prev =>
      prev.map(m => {
        if (m.id !== id) return m;
        // Shift start time earlier to simulate arrival
        return {
          ...m,
          startTime: Date.now() - m.durationMs
        };
      })
    );
  };

  // Claims assets from finished travels
  const handleClaimResources = (id: string) => {
    const mission = missions.find(m => m.id === id);
    if (!mission) return;

    // Clean up fleet - return ships back to stockpile
    const updatedShips = ships.map(s => {
      const assigned = mission.fleet[s.id] || 0;
      return { ...s, count: s.count + assigned };
    });

    // Roll random outcome if not already generated
    const rewards = mission.harvestedResources || {
      metal: 0,
      crystal: 0,
      deuterium: 0,
      credits: 0,
      dataPoints: 0
    };

    // Credit assets to account
    setResources(prev => ({
      ...prev,
      metal: prev.metal + rewards.metal,
      crystal: prev.crystal + rewards.crystal,
      deuterium: prev.deuterium + rewards.deuterium,
      credits: prev.credits + rewards.credits,
      dataPoints: prev.dataPoints + rewards.dataPoints
    }));

    setShips(updatedShips);
    // Erase mission active index
    setMissions(prev => prev.filter(m => m.id !== id));

    addEventLog('FLEET_RETURNED', 'ResolveSpaceVectorLanding', {
      missionId: id,
      claims_claimed: rewards,
      fleetReturned: mission.fleet
    });
  };

  // Commodities exhanger buys/sells
  const handleTradeResource = (
    resourceType: 'metal' | 'crystal' | 'deuterium',
    tradeType: 'buy' | 'sell',
    amount: number,
    costCredits: number
  ) => {
    setResources(prev => {
      let finalRes = { ...prev };
      
      if (tradeType === 'buy') {
        finalRes.credits -= costCredits;
        if (resourceType === 'metal') finalRes.metal += amount;
        if (resourceType === 'crystal') finalRes.crystal += amount;
        if (resourceType === 'deuterium') finalRes.deuterium += amount;
      } else {
        // Sell
        finalRes.credits += costCredits;
        if (resourceType === 'metal') finalRes.metal -= amount;
        if (resourceType === 'crystal') finalRes.crystal -= amount;
        if (resourceType === 'deuterium') finalRes.deuterium -= amount;
      }

      return finalRes;
    });

    addEventLog('TRADE_EXECUTED', 'PostMarketTransaction', {
      resource: resourceType,
      type: tradeType,
      quantity: amount,
      creditSumExchange: costCredits
    });
  };

  // Warp Simulation: generates passive hourly mining income instantly
  const handleFastForwardTime = (hours: number) => {
    const metalLevel = buildings.find(b => b.id === 'metal_mine')?.level || 0;
    const crystalLevel = buildings.find(b => b.id === 'crystal_synthesizer')?.level || 0;
    const deutLevel = buildings.find(b => b.id === 'deuterium_extractor')?.level || 0;
    const solarLevel = buildings.find(b => b.id === 'solar_power_array')?.level || 0;

    // Production coefficients per level per hour
    // metal_mine base rate is 30, crystal_synthesizer is 16, deuterium_extractor is 8 per level per minute.
    // In hourly units:
    const metalHour = 30 * metalLevel * activeUniverse.speedMultiplier * 60;
    const crystalHour = 16 * crystalLevel * activeUniverse.speedMultiplier * 60;
    const deutHour = 8 * deutLevel * activeUniverse.speedMultiplier * 60;
    const dataHour = 0.5 * (buildings.find(b => b.id === 'quantum_research_node')?.level || 0) * activeUniverse.speedMultiplier * 60;

    // Solar balance check
    const usedEnergy = (metalLevel * 10) + (crystalLevel * 12) + (deutLevel * 15);
    const maxEnergy = solarLevel * 45 * activeUniverse.speedMultiplier;
    const efficientFactor = usedEnergy > maxEnergy ? 0.70 : 1.0;

    const metalHarvest = Math.round(metalHour * hours * efficientFactor);
    const crystalHarvest = Math.round(crystalHour * hours * efficientFactor);
    const deutHarvest = Math.round(deutHour * hours * efficientFactor);
    const dataHarvest = Math.round(dataHour * hours);

    setResources(prev => ({
      ...prev,
      metal: prev.metal + metalHarvest,
      crystal: prev.crystal + crystalHarvest,
      deuterium: prev.deuterium + deutHarvest,
      dataPoints: prev.dataPoints + dataHarvest
    }));

    addEventLog('FEDERATION_SYNCED', 'FastForwardStellarState', {
      hoursElapsedSimulation: hours,
      resourcesGenerated: {
        metal: metalHarvest,
        crystal: crystalHarvest,
        deuterium: deutHarvest,
        dataPoints: dataHarvest
      }
    });
  };

  // BACKGROUND GAME TICK LOOP (runs every second)
  useEffect(() => {
    const mainGameLoop = setInterval(() => {
      // 1. Calculate and append resource delta increments per second
      const metalLevel = buildings.find(b => b.id === 'metal_mine')?.level || 0;
      const crystalLevel = buildings.find(b => b.id === 'crystal_synthesizer')?.level || 0;
      const deutLevel = buildings.find(b => b.id === 'deuterium_extractor')?.level || 0;
      const solarLevel = buildings.find(b => b.id === 'solar_power_array')?.level || 0;
      const quantumLevel = buildings.find(b => b.id === 'quantum_research_node')?.level || 0;

      // Base generation per second * levels * speed vector
      // 30 units/min per level = 0.5 units/sec per level
      const metalTarget = 0.5 * metalLevel * activeUniverse.speedMultiplier;
      const crystalTarget = 0.26 * crystalLevel * activeUniverse.speedMultiplier;
      const deutTarget = 0.13 * deutLevel * activeUniverse.speedMultiplier;
      const dataTarget = 0.02 * quantumLevel * activeUniverse.speedMultiplier;

      // Grid stability coefficients
      const usedEnergy = (metalLevel * 10) + (crystalLevel * 12) + (deutLevel * 15);
      const maxEnergy = solarLevel * 45 * activeUniverse.speedMultiplier;
      const efficientFactor = usedEnergy > maxEnergy ? 0.70 : 1.0;

      setResources(prev => ({
        ...prev,
        metal: prev.metal + (metalTarget * efficientFactor),
        crystal: prev.crystal + (crystalTarget * efficientFactor),
        deuterium: prev.deuterium + (deutTarget * efficientFactor),
        dataPoints: prev.dataPoints + dataTarget
      }));

      // 2. Drive active interstellar travels durations
      setMissions(prevMissions => {
        let changed = false;
        const mapped = prevMissions.map(mission => {
          const elapsed = Date.now() - mission.startTime;
          
          // Trigger outcome formulation upon reaching destination coords
          if (elapsed >= mission.durationMs && mission.status === 'transit') {
            changed = true;
            
            // Compose random narrative outcomes depending on mission types
            let textRep = '';
            let yields = { metal: 0, crystal: 0, deuterium: 0, credits: 0, dataPoints: 0 };

            if (mission.type === 'Expedition') {
              const rolls = [
                {
                  text: "Discovered an abandoned freighter hull orbiting a cold red giant block. Salvaged composite hulls.",
                  res: { metal: 1200, crystal: 600, deuterium: 0, credits: 0, dataPoints: 15 }
                },
                {
                  text: "Recorded unprecedented gravitational shifts adjacent to a local pulsar. Synthesized quantum records.",
                  res: { metal: 0, crystal: 200, deuterium: 150, credits: 0, dataPoints: 60 }
                },
                {
                  text: "Traded deuterium containers with friendly inter-universe nomadic prospectors who paid in credits.",
                  res: { metal: 0, crystal: 0, deuterium: 0, credits: 800, dataPoints: 10 }
                }
              ];
              const outcome = rolls[Math.floor(Math.random() * rolls.length)];
              textRep = outcome.text;
              yields = outcome.res;
            } else if (mission.type === 'Colonization') {
              // Deduct a colonial Ark ship since it gets deployed
              textRep = "Atmospheric shielding successfully established! Founded a brand-new sovereign colony quadrant and registered it into the galactic network ledger.";
              yields = { metal: 500, crystal: 500, deuterium: 100, credits: 0, dataPoints: 150 };
            } else if (mission.type === 'FederationTrade') {
              textRep = "Successfully synchronised commodity order-book logs over ActivityPub router, liquidating raw materials for commonwealth credits.";
              yields = { metal: 0, crystal: 0, deuterium: 0, credits: 1500, dataPoints: 30 };
            } else {
              textRep = "Engaged rogue deep-space pirate drone and dispatched its perimeter security barriers. Captured raw elements from wreckage.";
              yields = { metal: 2000, crystal: 1000, deuterium: 500, credits: 100, dataPoints: 30 };
            }

            return {
              ...mission,
              status: 'completed' as const,
              harvestedResources: yields,
              outcomeReport: textRep
            };
          }
          return mission;
        });

        // Trigger dynamic event logging inside updates safely
        return mapped;
      });

    }, 1000);

    return () => clearInterval(mainGameLoop);
  }, [buildings, activeUniverse]);

  // Live high-fidelity system time ticker for the immersive look
  const [liveSystemTime, setLiveSystemTime] = useState<string>('');
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      // Format as 2442.MM.DD // HH:MM:SS
      const year = 2442;
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const timeStr = date.toLocaleTimeString();
      setLiveSystemTime(`${year}.${month}.${day} // ${timeStr}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#050608] text-[#e0e6ed] flex flex-col border-[12px] border-[#1a1c23] relative">
      <div className="absolute inset-0 opacity-10 pointer-events-none artistic-grid-overlay z-0" />
      
      {/* SECTOR HEADER STATUS BANNER */}
      <header className="border-b border-[#2d333d] bg-[#0a0c12]/95 backdrop-blur sticky top-0 z-50 relative">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo Title Brand (Rotating diamond from Design HTML) */}
          <div className="flex items-center gap-4 select-none">
            <div className="w-8 h-8 bg-[#00ffd1] rounded-sm rotate-45 flex items-center justify-center shrink-0 glow-cyan-glowing">
              <div className="w-4 h-4 border-2 border-[#050608]"></div>
            </div>
            <div className="flex flex-col">
              <h1 className="text-md font-bold tracking-tighter leading-none text-[#00ffd1] font-display">
                GALACTIC COMMONWEALTH
              </h1>
              <span className="text-[9px] font-mono opacity-60 tracking-widest uppercase mt-0.5">
                Universe {activeUniverse.name} // Fed-Node: 0x7E2
              </span>
            </div>
          </div>

          {/* ACTIVE EMPIRE RESOURCE RESERVES HEADER */}
          <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 text-xs font-mono select-text bg-[#07090f] border border-[#2d333d] rounded p-2.5 px-4">
            
            <div className="flex items-center gap-1.5 border-r border-[#2d333d] pr-4 last:border-0 last:pr-0">
              <Pickaxe className="w-3.5 h-3.5 text-[#8892b0]" />
              <div>
                <span className="text-[8px] text-[#8892b0] block leading-none mb-0.5">METAL</span>
                <span className="text-white font-bold">{Math.round(resources.metal).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 border-r border-[#2d333d] pr-4 last:border-0 last:pr-0">
              <Gem className="w-3.5 h-3.5 text-[#4a90e2]" />
              <div>
                <span className="text-[8px] text-[#8892b0] block leading-none mb-0.5">CRYSTAL</span>
                <span className="text-white font-bold">{Math.round(resources.crystal).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 border-r border-[#2d333d] pr-4 last:border-0 last:pr-0">
              <Droplet className="w-3.5 h-3.5 text-[#00ffd1]" />
              <div>
                <span className="text-[8px] text-[#8892b0] block leading-none mb-0.5">DEUTERIUM</span>
                <span className="text-white font-bold">{Math.round(resources.deuterium).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 border-r border-[#2d333d] pr-4 last:border-0 last:pr-0">
              <CircleDollarSign className="w-3.5 h-3.5 text-amber-400" />
              <div>
                <span className="text-[8px] text-[#8892b0] block leading-none mb-0.5">CREDITS</span>
                <span className="text-[#00ffd1] font-bold">{Math.round(resources.credits).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-rose-500" />
              <div>
                <span className="text-[8px] text-[#8892b0] block leading-none mb-0.5">DATA</span>
                <span className="text-white font-bold">{Math.round(resources.dataPoints).toLocaleString()}</span>
              </div>
            </div>

          </div>

          {/* SYSTEM METRICS PLATFORM INFORMATION */}
          <div className="hidden lg:flex gap-6 text-right items-center">
            <div className="flex flex-col">
              <span className="text-[9px] opacity-40 uppercase font-mono tracking-wider">System Time</span>
              <span className="text-xs font-mono text-[#e0e6ed]">{liveSystemTime || "2442.09.12 // 14:22:51"}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] opacity-40 uppercase font-mono tracking-wider">Active Command</span>
              <span className="text-xs font-mono text-[#ff3d00] font-bold uppercase tracking-widest">
                ARCHON PRIME
              </span>
            </div>
          </div>

        </div>
      </header>

      {/* PRIMARY CENTRAL SCREEN LAYOUT AND ROUTINGS */}
      <main className="max-w-7xl w-full mx-auto px-4 py-8 space-y-8 flex-1 relative z-10">
        
        {/* TAB CONTROLLERS SELECTOR */}
        <div className="flex flex-wrap gap-2 border-b border-[#2d333d] pb-4 font-mono text-xs select-none">
          
          <button
            onClick={() => setActiveTab('colony')}
            className={`flex items-center gap-2 py-2 px-4 rounded-lg transition-all ${
              activeTab === 'colony'
                ? 'bg-emerald-500 text-gal-gray-950 font-bold shadow-lg shadow-emerald-500/5'
                : 'bg-gal-gray-900 border border-gal-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            <Pickaxe className="w-4 h-4" /> 🏰 Empire Hub
          </button>

          <button
            onClick={() => setActiveTab('shipyard')}
            className={`flex items-center gap-2 py-2 px-4 rounded-lg transition-all ${
              activeTab === 'shipyard'
                ? 'bg-emerald-500 text-gal-gray-950 font-bold shadow-lg shadow-emerald-500/5'
                : 'bg-gal-gray-900 border border-gal-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            <Compass className="w-4 h-4" /> 🚀 Orbital Shipyard & Missions
          </button>

          <button
            onClick={() => setActiveTab('market')}
            className={`flex items-center gap-2 py-2 px-4 rounded-lg transition-all ${
              activeTab === 'market'
                ? 'bg-emerald-500 text-gal-gray-950 font-bold shadow-lg shadow-emerald-500/5'
                : 'bg-gal-gray-900 border border-gal-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" /> 💳 Commodities Exchange
          </button>

          <button
            onClick={() => setActiveTab('federation')}
            className={`flex items-center gap-2 py-2 px-4 rounded-lg transition-all ${
              activeTab === 'federation'
                ? 'bg-emerald-500 text-gal-gray-950 font-bold shadow-lg shadow-emerald-500/5'
                : 'bg-gal-gray-900 border border-gal-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" /> 🌐 Sovereign Shards Directory
          </button>

          <button
            onClick={() => setActiveTab('rust_engine')}
            className={`flex items-center gap-2 py-2 px-4 rounded-lg transition-all ml-auto ${
              activeTab === 'rust_engine'
                ? 'bg-emerald-500 text-gal-gray-950 font-bold shadow-lg shadow-emerald-500/5'
                : 'bg-gal-gray-900 border border-gal-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            <Cpu className="w-4 h-4" /> 🛠️ Rust DB Logs (CQRS)
          </button>

        </div>

        {/* Tab content renders */}
        {activeTab === 'colony' && (
          <div className="space-y-6">
            <EmpireHub
              resources={resources}
              buildings={buildings}
              research={research}
              activeUniverseSpeed={activeUniverse.speedMultiplier}
              onUpgradeBuilding={handleUpgradeBuilding}
              onUpgradeResearch={handleUpgradeResearch}
              onFastForwardTime={handleFastForwardTime}
              isInstantBuild={isInstantBuild}
              onToggleInstantBuild={() => setIsInstantBuild(p => !p)}
            />
          </div>
        )}

        {activeTab === 'shipyard' && (
          <ShipyardHub
            resources={resources}
            ships={ships}
            missions={missions}
            onBuildShip={handleBuildShip}
            onLaunchMission={handleLaunchMission}
            onAccelerateMission={handleAccelerateMission}
            onClaimResources={handleClaimResources}
          />
        )}

        {activeTab === 'market' && (
          <MarketHub
            resources={resources}
            marketOrders={marketOrders}
            onTradeResource={handleTradeResource}
          />
        )}

        {activeTab === 'federation' && (
          <div className="space-y-6">
            <NetworkTopology
              universes={universes}
              activeUniverseId={activeUniverseId}
              activeMissions={missions}
            />

            <FederationDirectory
              universes={universes}
              activeUniverseId={activeUniverseId}
              onSelectUniverse={setActiveUniverseId}
              onLaunchUniverse={handleLaunchUniverse}
              onAddEventLog={addEventLog}
            />
          </div>
        )}

        {activeTab === 'rust_engine' && (
          <RustEngineVisualizer
            eventStream={eventStream}
            resources={resources}
            ships={ships}
            buildings={buildings}
            research={research}
          />
        )}

      </main>

      {/* IMMERSIVE ARTISTIC FLAIR FOOTER */}
      <footer className="border-t border-[#2d333d] bg-[#0a0c12] py-3 px-6 font-mono text-xs text-slate-400 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-2 text-[#00ffd1]">
            <span className="w-2 h-2 rounded-full bg-[#00ffd1] animate-pulse glow-cyan-glowing" />
            <span className="text-[10px] font-semibold tracking-wider uppercase">[SYSTEM_ACTIVE]</span>
            <span className="opacity-40 text-gray-500 text-[10px]">|</span>
            <span className="text-white text-[10px] uppercase tracking-wider">SHARD: {activeUniverse.name}</span>
          </div>

          <div className="flex-1 overflow-hidden max-w-lg hidden lg:block text-slate-400 text-[10px] select-none text-center">
            <div className="whitespace-nowrap animate-pulse">
              EVENTSTREAM:// {eventStream.slice(0, 3).map(e => `${e.eventType} (${e.commandName})`).join(' // ') || "LISTENING TO RUST AXUM EVENT-STREAM..."}
            </div>
          </div>

          <div className="flex items-center gap-4 text-[10px] text-gray-500">
            <span>v1.4.2-RUST-TOKIO</span>
            <div className="w-2.5 h-2.5 rounded-full bg-[#00ffd1] glow-cyan-glowing animate-pulse"></div>
          </div>
        </div>
      </footer>

    </div>
  );
}
