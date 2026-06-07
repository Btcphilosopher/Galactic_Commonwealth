/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BuildingInfo, ResearchItem, ResourceState } from '../types';
import { Pickaxe, Gem, Droplet, Sun, Cpu, Wrench, ShieldAlert, Sparkles, AlertCircle, ArrowUpCircle } from 'lucide-react';

interface EmpireHubProps {
  resources: ResourceState;
  buildings: BuildingInfo[];
  research: ResearchItem[];
  activeUniverseSpeed: number;
  onUpgradeBuilding: (buildingId: string) => void;
  onUpgradeResearch: (researchId: string) => void;
  onFastForwardTime: (hours: number) => void;
  isInstantBuild: boolean;
  onToggleInstantBuild: () => void;
}

export default function EmpireHub({
  resources,
  buildings,
  research,
  activeUniverseSpeed,
  onUpgradeBuilding,
  onUpgradeResearch,
  onFastForwardTime,
  isInstantBuild,
  onToggleInstantBuild
}: EmpireHubProps) {

  // Map icons safely
  const getIcon = (iconName: string, className: string) => {
    switch (iconName) {
      case 'Pickaxe': return <Pickaxe className={className} />;
      case 'Gem': return <Gem className={className} />;
      case 'Droplet': return <Droplet className={className} />;
      case 'Sun': return <Sun className={className} />;
      case 'Cpu': return <Cpu className={className} />;
      case 'Wrench': return <Wrench className={className} />;
      case 'ShieldAlert': return <ShieldAlert className={className} />;
      default: return <Wrench className={className} />;
    }
  };

  // Helper production speed models per level (resource rate per minute)
  const getResourceMultiplierRate = (bId: string, level: number) => {
    if (level === 0) return 0;
    const baseRates: Record<string, number> = {
      metal_mine: 30,
      crystal_synthesizer: 16,
      deuterium_extractor: 8,
      solar_power_array: 45,
      quantum_research_node: 3
    };
    const rate = baseRates[bId] || 0;
    return rate * level * activeUniverseSpeed;
  };

  // Formulas for next level pricing
  const getBuildingUpgradeCost = (b: BuildingInfo) => {
    const factor = Math.pow(b.multiplier, b.level);
    return {
      metalCost: Math.round(b.metalCostBase * factor),
      crystalCost: Math.round(b.crystalCostBase * factor)
    };
  };

  const getResearchUpgradeCost = (r: ResearchItem) => {
    const factor = Math.pow(r.multiplier, r.level);
    return {
      metalCost: Math.round(r.metalCostBase * factor),
      crystalCost: Math.round(r.crystalCostBase * factor),
      deuteriumCost: Math.round(r.deuteriumCostBase * factor)
    };
  };

  // Check if resources suffice
  const canAffordBuilding = (b: BuildingInfo) => {
    const cost = getBuildingUpgradeCost(b);
    return resources.metal >= cost.metalCost && resources.crystal >= cost.crystalCost;
  };

  const canAffordResearch = (r: ResearchItem) => {
    const cost = getResearchUpgradeCost(r);
    return (
      resources.metal >= cost.metalCost &&
      resources.crystal >= cost.crystalCost &&
      resources.deuterium >= cost.deuteriumCost
    );
  };

  // Energy Calculation
  const getEnergyMetrics = () => {
    const maxEnergy = getResourceMultiplierRate('solar_power_array', buildings.find(b => b.id === 'solar_power_array')?.level || 0);

    // Demand
    const metalLevel = buildings.find(b => b.id === 'metal_mine')?.level || 0;
    const crystalLevel = buildings.find(b => b.id === 'crystal_synthesizer')?.level || 0;
    const deutLevel = buildings.find(b => b.id === 'deuterium_extractor')?.level || 0;

    const usedEnergy = (metalLevel * 10) + (crystalLevel * 12) + (deutLevel * 15);

    return { maxEnergy, usedEnergy };
  };

  const { maxEnergy, usedEnergy } = getEnergyMetrics();
  const powerShortage = usedEnergy > maxEnergy;

  return (
    <div id="empire-colony-manager" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* LEFT COLUMN: Production metrics & simulation shortcuts */}
      <div className="space-y-6">
        <div className="bg-gal-gray-900 border border-gal-gray-700/60 rounded-xl p-5 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 rounded-full blur-2xl" />
          
          <h4 className="text-sm font-mono text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-400 animate-spin-slow" /> Sector Logistics
          </h4>

          {/* Core metrics visual columns */}
          <div className="space-y-4">
            <div className="bg-gal-gray-950 p-3.5 rounded-lg border border-gal-gray-800 space-y-2">
              <div className="flex justify-between text-xs text-gray-400">
                <span>Power Grid Load</span>
                <span className={powerShortage ? "text-orange-400" : "text-emerald-400"}>
                  {usedEnergy.toLocaleString()} / {maxEnergy.toLocaleString()} GW
                </span>
              </div>
              
              <div className="h-2 bg-gal-gray-900 rounded-full overflow-hidden border border-gal-gray-850">
                <div 
                  className={`h-full transition-all duration-300 ${powerShortage ? "bg-orange-500" : "bg-emerald-400"}`} 
                  style={{ width: `${Math.min(100, maxEnergy > 0 ? (usedEnergy / maxEnergy) * 100 : 0)}%` }}
                />
              </div>

              {powerShortage && (
                <div className="flex text-[9px] text-orange-400 items-start gap-1 p-1 px-2 bg-orange-500/10 rounded border border-orange-500/20 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>Grid shortage! High load limits mine extraction efficiency by 30%. Build Solar Power Arrays.</span>
                </div>
              )}
            </div>

            <div className="bg-gal-gray-950 p-3.5 rounded-lg border border-gal-gray-800 space-y-1 text-xs">
              <span className="text-gray-400 block mb-2 font-mono uppercase tracking-widest text-[10px]">Net Income (Per Hour)</span>
              
              <div className="flex justify-between border-b border-gal-gray-850 pb-1.5">
                <span className="text-gray-300 flex items-center gap-1"><Pickaxe className="w-3.5 h-3.5 text-gray-400" /> Metal</span>
                <span className="text-white font-mono font-bold">
                  +{Math.round(getResourceMultiplierRate('metal_mine', buildings.find(b => b.id === 'metal_mine')?.level || 0) * 60).toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between border-b border-gal-gray-850 py-1.5">
                <span className="text-gray-300 flex items-center gap-1"><Gem className="w-3.5 h-3.5 text-sky-400" /> Crystal</span>
                <span className="text-white font-mono font-bold">
                  +{Math.round(getResourceMultiplierRate('crystal_synthesizer', buildings.find(b => b.id === 'crystal_synthesizer')?.level || 0) * 60).toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between py-1.5 pb-0.5">
                <span className="text-gray-300 flex items-center gap-1"><Droplet className="w-3.5 h-3.5 text-emerald-400" /> Deuterium</span>
                <span className="text-white font-mono font-bold">
                  +{Math.round(getResourceMultiplierRate('deuterium_extractor', buildings.find(b => b.id === 'deuterium_extractor')?.level || 0) * 60).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Simulation Warp panel */}
            <div className="bg-gal-gray-950 p-3.5 rounded-lg border border-gal-gray-800">
              <span className="text-gray-400 block mb-2 font-mono uppercase tracking-widest text-[10px]">Cheat Panel (Speedup Testing)</span>
              
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  onClick={() => onFastForwardTime(1)}
                  className="bg-gal-gray-800 hover:bg-gal-gray-700/85 border border-gal-gray-700/50 py-1.5 px-2 rounded font-mono text-[10px] text-white font-medium transition-colors"
                >
                  ⚡ +1 Hour Warp
                </button>
                <button
                  onClick={() => onFastForwardTime(24)}
                  className="bg-gal-gray-800 hover:bg-gal-gray-700/85 border border-gal-gray-700/50 py-1.5 px-2 rounded font-mono text-[10px] text-white font-medium transition-colors"
                >
                  🚀 +24 Hours Warp
                </button>
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gal-gray-800/60">
                <span className="text-[10px] text-gray-400 font-mono">INSTANT BUILD</span>
                <button
                  onClick={onToggleInstantBuild}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isInstantBuild ? 'bg-emerald-500' : 'bg-gal-gray-800'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      isInstantBuild ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CENTER & RIGHT COLUMN: Buildings & Research Upgrade Grid */}
      <div className="lg:col-span-2 space-y-6">

        {/* Buildings Upgrades list */}
        <div className="bg-gal-gray-900 border border-gal-gray-700/60 rounded-xl p-5 shadow-xl relative">
          <h4 className="text-sm font-mono text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-1.5 border-b border-gal-gray-800 pb-3">
            <Wrench className="w-4 h-4" /> Mining Operations & Processing Infrastructure
          </h4>

          <div className="divide-y divide-gal-gray-800/60">
            {buildings.map((building) => {
              const costs = getBuildingUpgradeCost(building);
              const affordable = canAffordBuilding(building);
              const isMineProductive = building.id === 'metal_mine' || building.id === 'crystal_synthesizer' || building.id === 'deuterium_extractor';

              return (
                <div key={building.id} className="py-4 first:pt-1 last:pb-1 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                  <div className="flex gap-3 max-w-md">
                    <div className="p-2.5 rounded-lg bg-gal-gray-950 border border-gal-gray-800 flex items-center justify-center shrink-0 self-start mt-0.5">
                      {getIcon(building.icon, "w-6 h-6 text-emerald-400")}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h5 className="font-display font-bold text-white text-sm">{building.name}</h5>
                        <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono text-[9px] px-1.5 py-0.5 rounded font-semibold uppercase">
                          LvL {building.level}
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{building.description}</p>
                      
                      {/* Cost metrics */}
                      <div className="flex gap-3 mt-2 text-[10px] font-mono">
                        <span className={resources.metal >= costs.metalCost ? "text-gray-400" : "text-red-400 font-semibold"}>
                          Metal: <strong className="text-white">{costs.metalCost.toLocaleString()}</strong>
                        </span>
                        <span className={resources.crystal >= costs.crystalCost ? "text-gray-400" : "text-red-400 font-semibold"}>
                          Crystal: <strong className="text-white">{costs.crystalCost.toLocaleString()}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onUpgradeBuilding(building.id)}
                    disabled={!affordable}
                    className={`w-full md:w-auto px-4 py-2 rounded-lg text-xs font-semibold font-mono flex items-center justify-center gap-1.5 transition-all duration-200 uppercase tracking-wider ${
                      affordable
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-gal-gray-950 shadow-lg shadow-emerald-500/5 cursor-pointer'
                        : 'bg-gal-gray-950 border border-gal-gray-800 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <ArrowUpCircle className="w-4 h-4 shrink-0" /> {isInstantBuild ? 'Instant Upgrade' : 'Begin Build'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Research matrix list */}
        <div className="bg-gal-gray-900 border border-gal-gray-700/60 rounded-xl p-5 shadow-xl relative">
          <h4 className="text-sm font-mono text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-1.5 border-b border-gal-gray-800 pb-3">
            <Cpu className="w-4 h-4 text-emerald-400" /> Interstellar Technological Advancements
          </h4>

          <div className="divide-y divide-gal-gray-800/60">
            {research.map((item) => {
              const costs = getResearchUpgradeCost(item);
              const affordable = canAffordResearch(item);

              return (
                <div key={item.id} className="py-4 first:pt-1 last:pb-1 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                  <div className="flex gap-3 max-w-md">
                    <div className="p-2.5 rounded-lg bg-gal-gray-950 border border-gal-gray-800 flex items-center justify-center shrink-0 self-start mt-0.5">
                      <Cpu className="w-6 h-6 text-sky-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h5 className="font-display font-bold text-white text-sm">{item.name}</h5>
                        <div className="bg-sky-500/15 border border-sky-500/30 text-sky-400 font-mono text-[9px] px-1.5 py-0.5 rounded font-semibold uppercase">
                          Research Lvl {item.level}
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{item.description}</p>
                      
                      {/* Cost metrics */}
                      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[10px] font-mono">
                        <span className={resources.metal >= costs.metalCost ? "text-gray-400" : "text-red-400 font-semibold"}>
                          Metal: <strong className="text-white">{costs.metalCost.toLocaleString()}</strong>
                        </span>
                        <span className={resources.crystal >= costs.crystalCost ? "text-gray-400" : "text-red-400 font-semibold"}>
                          Crystal: <strong className="text-white">{costs.crystalCost.toLocaleString()}</strong>
                        </span>
                        <span className={resources.deuterium >= costs.deuteriumCost ? "text-gray-400" : "text-red-400 font-semibold"}>
                          Deuterium: <strong className="text-white">{costs.deuteriumCost.toLocaleString()}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onUpgradeResearch(item.id)}
                    disabled={!affordable}
                    className={`w-full md:w-auto px-4 py-2 rounded-lg text-xs font-semibold font-mono flex items-center justify-center gap-1.5 transition-all duration-200 uppercase tracking-wider ${
                      affordable
                        ? 'bg-sky-500 hover:bg-sky-400 text-gal-gray-950 shadow-lg shadow-sky-500/5 cursor-pointer'
                        : 'bg-gal-gray-950 border border-gal-gray-800 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <ArrowUpCircle className="w-4 h-4 shrink-0" /> Upgrade Tech
                  </button>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
