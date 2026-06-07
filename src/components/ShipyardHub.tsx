/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShipBlueprint, FleetMission, ResourceState, MissionType } from '../types';
import { Rocket, ShieldAlert, Compass, Globe, CircleDollarSign, Plus, CheckCircle2, Navigation, Anchor, Star, Clock, AlertTriangle } from 'lucide-react';

interface ShipyardHubProps {
  resources: ResourceState;
  ships: ShipBlueprint[];
  missions: FleetMission[];
  onBuildShip: (shipId: string, count: number) => void;
  onLaunchMission: (mission: FleetMission) => void;
  onAccelerateMission: (id: string) => void;
  onClaimResources: (id: string) => void;
}

export default function ShipyardHub({
  resources,
  ships,
  missions,
  onBuildShip,
  onLaunchMission,
  onAccelerateMission,
  onClaimResources
}: ShipyardHubProps) {
  const [selectedMissionType, setSelectedMissionType] = useState<MissionType>('Expedition');
  const [targetCoords, setTargetCoords] = useState('3:114:9');
  
  // Ship deployment dispatch choices state (selected counts to send)
  const [fleetSelection, setFleetSelection] = useState<Record<string, number>>({});
  const [buildQuantities, setBuildQuantities] = useState<Record<string, number>>({});

  const handleBuildQtyChange = (shipId: string, qty: number) => {
    setBuildQuantities(prev => ({ ...prev, [shipId]: Math.max(0, qty) }));
  };

  const handleFleetSelectionChange = (shipId: string, qty: number, maxQty: number) => {
    const val = Math.min(maxQty, Math.max(0, qty));
    setFleetSelection(prev => ({ ...prev, [shipId]: val }));
  };

  const triggerBuild = (shipId: string) => {
    const qty = buildQuantities[shipId] || 1;
    if (qty <= 0) return;
    onBuildShip(shipId, qty);
    setBuildQuantities(prev => ({ ...prev, [shipId]: 0 }));
  };

  // Dispatch logic
  const handleDispatch = () => {
    // Check if player selected anything at all
    let activeCount = 0;
    for (const val of Object.values(fleetSelection)) {
      activeCount += (val as number) || 0;
    }
    if (activeCount <= 0) {
      alert("You must assign at least 1 starship to this flight crew.");
      return;
    }

    // Coordinates syntax validation: [0-9]:[0-9]:[0-9]
    const regex = /^\d+:\d+:\d+$/;
    if (!regex.test(targetCoords)) {
      alert("Invalid coordinate destination index. Format must be [Galaxy:System:Position], e.g. 3:114:9");
      return;
    }

    // Create unique ID
    const missionId = `mission-${Date.now()}`;
    const startNow = Date.now();

    // Standard timing base (e.g. 20-30 seconds depending on propulsion tech level)
    const baseTravelTimeMs = 35000;
    
    // De-structure fleet so we don't dispatch empty placeholders
    const finalFleet: Record<string, number> = {};
    Object.entries(fleetSelection).forEach(([k, v]) => {
      if ((v as number) > 0) finalFleet[k] = v as number;
    });

    const newMission: FleetMission = {
      id: missionId,
      type: selectedMissionType,
      universeId: 'universe-alpha', // Bound locally in demo context
      fleet: finalFleet,
      originPlanetId: 'capital-colony',
      originCoords: '1:44:3',
      destinationCoords: targetCoords,
      startTime: startNow,
      durationMs: baseTravelTimeMs,
      status: 'transit',
      progress: 0
    };

    onLaunchMission(newMission);
    
    // Reset inputs
    const resetFleet: Record<string, number> = {};
    ships.forEach(s => { resetFleet[s.id] = 0; });
    setFleetSelection(resetFleet);
  };

  // Utility to determine affordable build states
  const getMaxAffordable = (s: ShipBlueprint) => {
    const byMetal = s.metalCost > 0 ? Math.floor(resources.metal / s.metalCost) : Infinity;
    const byCrystal = s.crystalCost > 0 ? Math.floor(resources.crystal / s.crystalCost) : Infinity;
    const byDeut = s.deuteriumCost > 0 ? Math.floor(resources.deuterium / s.deuteriumCost) : Infinity;
    return Math.min(byMetal, byCrystal, byDeut);
  };

  return (
    <div id="shipyard-operations-deck" className="grid grid-cols-1 xl:grid-cols-3 gap-6">

      {/* LEFT PANEL: Hull Assembly Line */}
      <div className="xl:col-span-1 space-y-6">
        <div className="bg-gal-gray-900 border border-gal-gray-700/60 rounded-xl p-5 shadow-xl relative">
          <h4 className="text-sm font-mono text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-1.5 border-b border-gal-gray-800 pb-3">
            <Anchor className="w-4 h-4" /> Shipyard Assembly Bay
          </h4>

          <div className="space-y-4">
            {ships.map((ship) => {
              const maxAffordable = getMaxAffordable(ship);
              const buildQty = buildQuantities[ship.id] || 0;
              const canBuild = maxAffordable > 0 && buildQty <= maxAffordable && buildQty > 0;

              return (
                <div key={ship.id} className="bg-gal-gray-950 border border-gal-gray-800/80 rounded-lg p-3.5 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="font-display font-bold text-white text-xs flex items-center gap-2">
                        {ship.name}
                        <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase">
                          Owned: {ship.count}
                        </span>
                      </h5>
                      <p className="text-[11px] text-gray-400 mt-1 line-clamp-2">{ship.description}</p>
                    </div>
                  </div>

                  <div className="text-[10px] font-mono grid grid-cols-3 text-gray-500 gap-1 mt-1">
                    <span>Mtl: <strong className="text-gray-300">{ship.metalCost}</strong></span>
                    <span>Cry: <strong className="text-gray-300">{ship.crystalCost}</strong></span>
                    <span>Deu: <strong className="text-gray-300">{ship.deuteriumCost}</strong></span>
                  </div>

                  {/* Quantity and build inputs */}
                  <div className="flex gap-2 items-center border-t border-gal-gray-800/60 pt-3">
                    <div className="flex-1 flex gap-1 items-center bg-gal-gray-900 rounded border border-gal-gray-800 p-1">
                      <input
                        type="number"
                        min="1"
                        max={maxAffordable}
                        value={buildQty || ''}
                        onChange={(e) => handleBuildQtyChange(ship.id, parseInt(e.target.value) || 0)}
                        className="w-full bg-transparent outline-none text-white text-center font-mono text-xs"
                        placeholder="Qty"
                      />
                      <button
                        onClick={() => handleBuildQtyChange(ship.id, maxAffordable)}
                        disabled={maxAffordable <= 0}
                        className="text-[9px] px-1.5 py-1 text-emerald-400 font-bold bg-emerald-500/10 rounded uppercase hover:bg-emerald-500/25 shrink-0"
                      >
                        Max ({maxAffordable})
                      </button>
                    </div>

                    <button
                      onClick={() => triggerBuild(ship.id)}
                      disabled={!canBuild}
                      className={`px-3 py-1.5 rounded text-xs font-mono font-bold flex items-center gap-1 transition-all ${
                        canBuild
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-gal-gray-950 cursor-pointer'
                          : 'bg-gal-gray-900 text-gray-600 border border-gal-gray-800 cursor-not-allowed'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" /> Assemble
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MIDDLE & RIGHT PANEL: Launcher & active mission monitoring */}
      <div className="xl:col-span-2 space-y-6">

        {/* Mission Dispatcher */}
        <div className="bg-gal-gray-900 border border-gal-gray-700/60 rounded-xl p-5 shadow-xl">
          <h4 className="text-sm font-mono text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-1.5 border-b border-gal-gray-800 pb-3">
            <Compass className="w-4 h-4 text-emerald-400" /> Expeditionary Fleet Launcher
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
            
            {/* Column 1: Configs */}
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase mb-1">MISSION CLASSIFICATION</label>
                <select
                  value={selectedMissionType}
                  onChange={(e) => setSelectedMissionType(e.target.value as MissionType)}
                  className="w-full bg-gal-gray-950 border border-gal-gray-800 outline-none text-white rounded p-2 font-mono text-xs focus:border-emerald-500/40"
                >
                  <option value="Expedition">📡 EXPEDITION (Survey Unknown Space)</option>
                  <option value="Colonization">🪐 COLONIZATION (Establish New Outpost)</option>
                  <option value="FederationTrade">💳 FEDERATION TRADE (Remote Commerce Sync)</option>
                  <option value="Patrol">🛡️ INTERSTELAR PATROL (Raid Defender Combat)</option>
                </select>
                <p className="text-[10px] text-gray-500 mt-1">
                  {selectedMissionType === 'Expedition' && 'Launches deep surveys to bring back random Metal caches, Composite Crystals, and Credits.'}
                  {selectedMissionType === 'Colonization' && 'Deploys a giant Colonial Ark to register a new capital sector inside the commonwealth index.'}
                  {selectedMissionType === 'FederationTrade' && 'Syncs local Deuterium values with federated universe markets, converting fuel directly to Credits.'}
                  {selectedMissionType === 'Patrol' && 'Engages automatic system pirates with high structural lasers, gaining massive defensive bonuses.'}
                </p>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase mb-1 flex justify-between">
                  <span>TARGET COORD GRID</span>
                  <span className="text-emerald-400 text-[9px] lowercase font-normal">[galaxy:system:sector]</span>
                </label>
                <input
                  type="text"
                  value={targetCoords}
                  onChange={(e) => setTargetCoords(e.target.value)}
                  className="w-full bg-gal-gray-950 border border-gal-gray-800 outline-none text-white rounded p-2 font-mono text-xs focus:border-emerald-500/40"
                  placeholder="e.g. 3:114:9"
                />
              </div>
            </div>

            {/* Column 2: Crew Selection Slider / Counters */}
            <div className="space-y-3">
              <label className="block text-[10px] font-mono text-gray-400 uppercase">DECK FLEET CREW MATRIX</label>
              
              <div className="space-y-2 bg-gal-gray-950 border border-gal-gray-800 p-3 rounded-lg max-h-48 overflow-y-auto">
                {ships.filter(s => s.count > 0).length === 0 ? (
                  <div className="text-center text-[10px] text-gray-500 font-mono py-6">
                    No active vessels currently docked. Assemble hull frames from the left-hand bay panel first.
                  </div>
                ) : (
                  ships.filter(s => s.count > 0).map((ship) => {
                    const selCount = fleetSelection[ship.id] || 0;
                    return (
                      <div key={ship.id} className="flex items-center justify-between text-xs font-mono border-b border-gal-gray-800 pb-1.5 last:border-0 last:pb-0">
                        <span className="text-gray-300 text-[11px]">{ship.name} <strong className="text-emerald-400">({ship.count})</strong></span>
                        <div className="flex items-center gap-1 justify-end bg-gal-gray-900 border border-gal-gray-800 px-1 py-0.5 rounded">
                          <input
                            type="number"
                            min="0"
                            max={ship.count}
                            value={selCount || ''}
                            onChange={(e) => handleFleetSelectionChange(ship.id, parseInt(e.target.value) || 0, ship.count)}
                            className="w-12 text-center bg-transparent outline-none text-white font-bold"
                          />
                          <button
                            onClick={() => handleFleetSelectionChange(ship.id, ship.count, ship.count)}
                            className="bg-emerald-500/10 text-emerald-400 px-1 py-0.5 rounded text-[9px] font-bold"
                          >
                            All
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <button
                onClick={handleDispatch}
                disabled={ships.filter(s => s.count > 0).length === 0}
                className={`w-full py-2.5 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-colors uppercase tracking-widest ${
                  ships.filter(s => s.count > 0).length === 0
                    ? 'bg-gal-gray-950 text-gray-600 cursor-not-allowed border border-gal-gray-800'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-gal-gray-950 cursor-pointer'
                }`}
              >
                <Navigation className="w-4 h-4" /> Engage Stellar FTL Launch
              </button>
            </div>

          </div>
        </div>

        {/* Active Flights */}
        <div id="active-space-routes-card" className="bg-gal-gray-900 border border-gal-gray-700/60 rounded-xl p-5 shadow-xl relative overflow-hidden">
          <h4 className="text-sm font-mono text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-1.5 border-b border-gal-gray-800 pb-3">
            <Clock className="w-4 h-4 text-emerald-400" /> In-Flight Navigation Radar System
          </h4>

          <div className="space-y-4">
            {missions.length === 0 ? (
              <div className="text-center py-10 font-mono text-xs text-gray-500 border border-dashed border-gal-gray-800 rounded-xl">
                <span>No active flight paths registered on deep radar. Dispatched ships appear here.</span>
              </div>
            ) : (
              missions.map((mission) => {
                const elapsed = Date.now() - mission.startTime;
                const percent = Math.min(100, Math.max(0, (elapsed / mission.durationMs) * 100));
                const isArrived = percent >= 100;
                
                // Represent ships string
                const shipLabels = Object.entries(mission.fleet)
                  .map(([id, count]) => `${count}x ${ships.find(s => s.id === id)?.name || id}`)
                  .join(', ');

                return (
                  <div key={mission.id} className="bg-gal-gray-950 border border-gal-gray-800 rounded-xl p-4 space-y-3 relative overflow-hidden">
                    
                    {/* Header info */}
                    <div className="flex justify-between items-start text-xs font-mono">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${isArrived ? 'bg-emerald-400' : 'bg-sky-450 bg-sky-400 animate-pulse'}`} />
                          <span className="text-white font-bold uppercase">{mission.type} Vector</span>
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1">Crew payload: <strong className="text-gray-300">{shipLabels}</strong></p>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-gray-400 block">Flight Coordinates</span>
                        <span className="text-white font-semibold">{mission.originCoords} ➔ {mission.destinationCoords}</span>
                      </div>
                    </div>

                    {/* Progress tracking */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono mx-1">
                        <span className="text-gray-500">
                          {isArrived ? 'Vessel reached orbit' : 'FTL Travel Phase'}
                        </span>
                        <span className="text-emerald-400">{Math.round(percent)}%</span>
                      </div>

                      <div className="w-full bg-gal-gray-900 h-1.5 rounded-full overflow-hidden border border-gal-gray-850">
                        <div 
                          className={`h-full transition-all duration-300 ${percent >= 100 ? 'bg-emerald-400' : 'bg-sky-400'}`} 
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>

                    {/* Completion control or Fast forward option */}
                    <div className="flex justify-between items-center text-[10px] font-mono border-t border-gal-gray-800/80 pt-2.5">
                      <span className="text-gray-500">
                        ID: <strong className="text-gray-400">{mission.id.slice(0, 12)}...</strong>
                      </span>

                      {!isArrived ? (
                        <button
                          onClick={() => onAccelerateMission(mission.id)}
                          className="bg-emerald-500/10 text-emerald-400 font-bold px-2 py-1 rounded border border-emerald-500/20 hover:bg-emerald-500/25 transition-colors uppercase text-[9px]"
                        >
                          ⚡ ACCELERATE TRANSIT
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Orbit Reached</span>
                          <button
                            onClick={() => onClaimResources(mission.id)}
                            className="bg-emerald-500 text-gal-gray-950 font-bold px-2.5 py-1 rounded hover:bg-emerald-400 transition-colors uppercase text-[9px]"
                          >
                            Read Log & De-orbit
                          </button>
                        </div>
                      )}
                    </div>

                    {/* If complete, show outcome report */}
                    {isArrived && mission.outcomeReport && (
                      <div className="bg-emerald-500/[0.04] p-2.5 border border-emerald-500/30 rounded mt-2 text-[10px] font-mono text-emerald-300 space-y-1">
                        <div className="font-bold flex items-center gap-1 text-[9px] uppercase tracking-wider text-emerald-400">
                          <Star className="w-3.5 h-3.5" /> SECURE DECRYPTION REPORT:
                        </div>
                        <p className="leading-relaxed leading-normal">{mission.outcomeReport}</p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
