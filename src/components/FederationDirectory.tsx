/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Universe } from '../types';
import { Server, ShieldAlert, Cpu, Globe, Rocket, Plus, CheckCircle, Wifi, Users, Layers } from 'lucide-react';

interface FederationDirectoryProps {
  universes: Universe[];
  activeUniverseId: string;
  onSelectUniverse: (id: string) => void;
  onLaunchUniverse: (newUni: Universe) => void;
  onAddEventLog: (eventType: string, command: string, payload: any) => void;
}

export default function FederationDirectory({
  universes,
  activeUniverseId,
  onSelectUniverse,
  onLaunchUniverse,
  onAddEventLog
}: FederationDirectoryProps) {
  const [showLauncher, setShowLauncher] = useState(false);
  const [newUniName, setNewUniName] = useState('Universe Delta');
  const [speedMultiplier, setSpeedMultiplier] = useState(5);
  const [pvpEnabled, setPvpEnabled] = useState(true);
  const [federated, setFederated] = useState(true);
  const [starterMetal, setStarterMetal] = useState(1500);

  // States for the terminal launch sequence
  const [isLaunching, setIsLaunching] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [launchProgress, setLaunchProgress] = useState(0);

  const startInstantiationSequence = () => {
    if (!newUniName.trim()) return;
    setIsLaunching(true);
    setTerminalLogs([]);
    setLaunchProgress(0);

    const logs = [
      '⚡ [SYS]: Initializing sovereign cluster allocation request on context node "rust_tokio_actor_host_09"...',
      '📦 [SYS]: Downloading cargo dependencies for galactic-commonwealth-core (v2.1.0-beta)...',
      '🔧 [BUILD]: Compiling axum_gateway (v2.1) ...',
      '🔧 [BUILD]: Compiling galactic_combat_engine (v1.8) ...',
      '🔧 [BUILD]: Compiling federation_broker_activitypub (v2.4) ...',
      '🔧 [BUILD]: Finished dev [unoptimized + debuginfo] target(s) in 1.45s',
      '⚙️ [TOKIO]: Initializing multi-threaded engine runtime with max parallel worker threads: 8',
      '🗄️ [POSTGRES]: Connecting to pool postgressql://db-admin:********@127.0.0.1:5432/galactic_commonwealth',
      '🗄️ [POSTGRES]: Run database schema migration: 001_create_universes_ledger.sql [SUCCESS]',
      '🗄️ [POSTGRES]: Run database schema migration: 002_create_event_streams.sql [SUCCESS]',
      '🏎️ [REDIS]: Initializing event caching socket protocol on unix:///var/run/redis.sock',
      '🛡️ [CRYPTO]: Generating secure RSA-4096 signing keypair for federated verification...',
      '🌐 [FEDERATION]: Registering ActivityPub actor URI -> https://federation.galacticcommonwealth.org/actor/' + newUniName.toLowerCase().replace(/\s+/g, '-'),
      '🚀 [ENGINE]: Actively spawning simulated stellar system constellations with random resources...',
      '🌈 [SUCCESS]: Universe registration broadcast complete on global DNS ledger. Galactic commonwealth is born!'
    ];

    let currentLogIndex = 0;
    const interval = setInterval(() => {
      if (currentLogIndex < logs.length) {
        setTerminalLogs(prev => [...prev, logs[currentLogIndex]]);
        setLaunchProgress(Math.min(100, Math.round(((currentLogIndex + 1) / logs.length) * 100)));
        currentLogIndex++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          const newlyLaunched: Universe = {
            id: 'universe-' + newUniName.toLowerCase().replace(/\s+/g, '-'),
            name: newUniName,
            description: `Federated space sector launched by regional server community. PvP is ${pvpEnabled ? 'permitted' : 'disabled'}. Economic parameters run at ${speedMultiplier}x game tick speeds.`,
            speedMultiplier: speedMultiplier,
            maxPlayers: 10000,
            activePlayers: 1, // The creator player
            pvpEnabled: pvpEnabled,
            federated: federated,
            createdDate: new Date().toISOString().split('T')[0],
            pingMs: Math.floor(Math.random() * 40) + 15,
            economicIndex: 1.0,
            isUserCreated: true
          };

          onLaunchUniverse(newlyLaunched);
          onAddEventLog(
            'FEDERATION_SYNCED',
            'InitializeSovereignUniverse',
            {
              universeId: newlyLaunched.id,
              name: newlyLaunched.name,
              speedMultiplier: newlyLaunched.speedMultiplier,
              federated: newlyLaunched.federated
            }
          );
          setIsLaunching(false);
          setShowLauncher(false);
        }, 800);
      }
    }, 280);
  };

  return (
    <div id="federation-directory-card" className="bg-gal-gray-900 border border-gal-gray-700/60 rounded-xl p-5 shadow-2xl relative">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xl font-display font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" /> Federated Universes Explorer
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Choose an active universe sector or configure your own nodes to spawn independent federated shards.
          </p>
        </div>

        {!showLauncher && (
          <button
            id="btn-open-launcher"
            onClick={() => setShowLauncher(true)}
            className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-gal-gray-950 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors duration-200"
          >
            <Plus className="w-4 h-4 text-gal-gray-950" strokeWidth={3} /> Launch Universe
          </button>
        )}
      </div>

      {showLauncher ? (
        <div id="launcher-control-panel" className="bg-gal-gray-950 border border-gal-gray-800 rounded-xl p-5 mb-4 relative">
          <h4 className="text-sm font-mono text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
            <Rocket className="w-4 h-4" /> Instantiate Sovereign Node
          </h4>

          {isLaunching ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs font-mono text-gray-400">
                <span>Spawning: <strong className="text-white">{newUniName}</strong></span>
                <span className="text-emerald-400">{launchProgress}% Complete</span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gal-gray-900 h-2 rounded-full overflow-hidden border border-gal-gray-800">
                <div className="bg-emerald-400 h-full transition-all duration-200" style={{ width: `${launchProgress}%` }} />
              </div>

              {/* Terminal compiler logs logs screen */}
              <div className="bg-black/90 p-4 rounded border border-gal-gray-700 h-48 overflow-y-auto font-mono text-[9px] text-emerald-300 space-y-1 select-text">
                {terminalLogs.map((log, i) => (
                  <div key={i} className="leading-tight break-all">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs font-mono">
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-400 mb-1">UNIVERSE INSTANCE NAME</label>
                  <input
                    type="text"
                    value={newUniName}
                    onChange={(e) => setNewUniName(e.target.value)}
                    className="w-full bg-gal-gray-900 border border-gal-gray-800 focus:border-emerald-500/50 outline-none rounded p-2 text-white font-mono text-xs"
                    placeholder="e.g. Universe Delta"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-gray-400 mb-1">
                    <span>GAME SPEED MULTIPLIER</span>
                    <span className="text-emerald-400">{speedMultiplier}x speed</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={speedMultiplier}
                    onChange={(e) => setSpeedMultiplier(parseInt(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                  <div className="text-[10px] text-gray-500 mt-1">Faster speeds increase mine generation rates and reduce fleet travel cooldown timers.</div>
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">STARTER RESOURCES BONUS (METAL)</label>
                  <input
                    type="number"
                    min="100"
                    max="10000"
                    step="100"
                    value={starterMetal}
                    onChange={(e) => setStarterMetal(parseInt(e.target.value))}
                    className="w-full bg-gal-gray-900 border border-gal-gray-800 focus:border-emerald-500/50 outline-none rounded p-2 text-white font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-gal-gray-900 p-3 rounded border border-gal-gray-800/80">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="text-white font-bold text-xs flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-blue-400" /> FEDERATED INSTANCE
                      </h5>
                      <p className="text-[10px] text-gray-400 mt-0.5">Allow player migration & trade routes with other universes.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={federated}
                      onChange={(e) => setFederated(e.target.checked)}
                      className="w-4 h-4 accent-emerald-400 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="bg-gal-gray-900 p-3 rounded border border-gal-gray-800/80">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="text-white font-bold text-xs flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5 text-orange-400" /> PvP WARFARE ALLOWED
                      </h5>
                      <p className="text-[10px] text-gray-400 mt-0.5">Enables pirate raids and defensive intercept combat scenarios.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={pvpEnabled}
                      onChange={(e) => setPvpEnabled(e.target.checked)}
                      className="w-4 h-4 accent-emerald-400 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setShowLauncher(false)}
                    className="flex-1 border border-gal-gray-700 hover:bg-gal-gray-800 text-gray-300 py-2 rounded font-semibold transition-colors text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={startInstantiationSequence}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-gal-gray-9ped text-gal-gray-950 font-bold py-2 rounded text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Initialize Server
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {universes.map((universe) => {
          const isActive = universe.id === activeUniverseId;
          return (
            <div
              key={universe.id}
              onClick={() => onSelectUniverse(universe.id)}
              className={`border rounded-xl p-4 cursor-pointer transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
                isActive
                  ? 'bg-emerald-500/[0.04] border-emerald-500 shadow-lg shadow-emerald-500/5'
                  : 'bg-gal-gray-950 border-gal-gray-800/80 hover:border-gal-gray-700/80'
              }`}
            >
              <div>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-1.5">
                    <Server className={`w-4 h-4 ${isActive ? 'text-emerald-400 animate-pulse' : 'text-gray-400'}`} />
                    <h4 className="font-display font-medium text-white text-sm">{universe.name}</h4>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-mono">
                    <span className={`w-1.5 h-1.5 rounded-full ${universe.federated ? 'bg-emerald-400' : 'bg-gray-500'}`} />
                    <span className="text-gray-400">{universe.federated ? 'Fed' : 'Sovereign'}</span>
                  </div>
                </div>

                <p className="text-xs text-gray-400 mt-2 line-clamp-2 min-h-[32px]">{universe.description}</p>
              </div>

              <div className="border-t border-gal-gray-800/80 mt-4 pt-3 space-y-2 text-[10px] font-mono text-gray-400">
                <div className="flex justify-between">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3 text-emerald-400/80" /> ACTIVE POPULATION
                  </span>
                  <span className="text-white font-bold">{universe.activePlayers.toLocaleString()}</span>
                </div>

                <div className="flex justify-between">
                  <span className="flex items-center gap-1">
                    <Cpu className="w-3 h-3 text-emerald-400/80" /> TICK TIME SPEED
                  </span>
                  <span className="text-white font-bold">{universe.speedMultiplier}x (Fast)</span>
                </div>

                <div className="flex justify-between">
                  <span className="flex items-center gap-1">
                    <Wifi className="w-3 h-3 text-emerald-400/80" /> LEDGER LATENCY
                  </span>
                  <span className="text-emerald-400 font-bold">{universe.pingMs}ms</span>
                </div>
              </div>

              {isActive && (
                <div className="absolute top-0 right-0 bg-emerald-500 text-gal-gray-950 text-[8px] font-mono px-2 py-0.5 rounded-bl font-semibold uppercase tracking-wider">
                  Active
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
