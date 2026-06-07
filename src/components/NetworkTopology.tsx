/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Universe, FleetMission } from '../types';
import { Orbit, Wifi, Network, ShieldCheck, Database, Server } from 'lucide-react';
import { motion } from 'motion/react';

interface NetworkTopologyProps {
  universes: Universe[];
  activeUniverseId: string;
  activeMissions: FleetMission[];
}

export default function NetworkTopology({ universes, activeUniverseId, activeMissions }: NetworkTopologyProps) {
  const [activePackets, setActivePackets] = useState<{ id: string; from: string; to: string; progress: number; type: string }[]>([]);

  // Periodically generate simulated data sync packet animations between federated universes
  useEffect(() => {
    const federatedList = universes.filter(u => u.federated);
    if (federatedList.length < 2) return;

    const interval = setInterval(() => {
      // Pick random source and target
      const fromIdx = Math.floor(Math.random() * federatedList.length);
      let toIdx = Math.floor(Math.random() * federatedList.length);
      while (toIdx === fromIdx) {
        toIdx = Math.floor(Math.random() * federatedList.length);
      }

      const fromNode = federatedList[fromIdx];
      const toNode = federatedList[toIdx];

      const packetTypes = ['CONSENSUS_SYNC', 'TRADE_MANIFEST', 'IDENTITY_UPDATE', 'MIGRATION_VOTE'];
      const randomType = packetTypes[Math.floor(Math.random() * packetTypes.length)];

      const newPacket = {
        id: `pack-${Date.now()}-${Math.random()}`,
        from: fromNode.id,
        to: toNode.id,
        progress: 0,
        type: randomType
      };

      setActivePackets(prev => [...prev.slice(-10), newPacket]);
    }, 4500);

    return () => clearInterval(interval);
  }, [universes]);

  // Animate transiting packets
  useEffect(() => {
    const task = setInterval(() => {
      setActivePackets(prev =>
        prev
          .map(p => ({ ...p, progress: p.progress + 2.5 }))
          .filter(p => p.progress <= 100)
      );
    }, 100);
    return () => clearInterval(task);
  }, []);

  // Map Universe IDs to canvas coordinates [x, y]
  const getNodeCoordinates = (id: string, idx: number, total: number) => {
    // Basic ring layout
    const angle = (idx * 2 * Math.PI) / total - Math.PI / 2;
    const radius = 100;
    const centerX = 200;
    const centerY = 140;
    return {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle)
    };
  };

  const federatedUniverses = universes.filter(u => u.federated);

  return (
    <div id="federation-network-topology" className="bg-gal-gray-900 border border-gal-gray-700/60 rounded-xl p-5 shadow-2xl relative overflow-hidden">
      {/* Visual Ambient Backdrops */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-60 h-60 bg-blue-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1 px-2 text-[10px] font-mono tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              FEDERATION ONLINE
            </div>
            <span className="text-xs font-mono text-gray-500">v1.4.2-rust</span>
          </div>
          <h3 className="text-xl font-display font-bold text-white mt-1 flex items-center gap-2">
            <Network className="w-5 h-5 text-emerald-400" /> Decentralized World Ledger
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Inter-server ActivityPub event sync protocol. Nodes sign state transactions using cryptographic keys.
          </p>
        </div>

        <div className="flex gap-2 text-xs font-mono">
          <div className="bg-gal-gray-950/80 px-3 py-1.5 rounded border border-gal-gray-700 flex items-center gap-2">
            <Orbit className="w-4 h-4 text-emerald-400 animate-spin-slow" />
            <span>Active Links: <strong className="text-white">{federatedUniverses.length} / {universes.length}</strong></span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
        {/* SVG Node Grid Topology Map */}
        <div className="lg:col-span-2 bg-gal-gray-950 rounded-xl border border-gal-gray-800 p-4 flex justify-center items-center h-80 relative select-none">
          <div className="absolute inset-0 bg-[radial-gradient(#121824_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />

          <svg viewBox="0 0 400 280" className="w-full h-full max-w-md relative z-10">
            {/* Draw Fed lines */}
            {federatedUniverses.map((nodeA, idxA) => {
              const posA = getNodeCoordinates(nodeA.id, idxA, federatedUniverses.length);
              return federatedUniverses.slice(idxA + 1).map((nodeB, idxB) => {
                const globalIdxB = idxA + 1 + idxB;
                const posB = getNodeCoordinates(nodeB.id, globalIdxB, federatedUniverses.length);
                const isActiveConnection = nodeA.id === activeUniverseId || nodeB.id === activeUniverseId;

                return (
                  <g key={`${nodeA.id}-${nodeB.id}`}>
                    <line
                      x1={posA.x}
                      y1={posA.y}
                      x2={posB.x}
                      y2={posB.y}
                      stroke={isActiveConnection ? '#10b981' : '#1e2638'}
                      strokeWidth={isActiveConnection ? 1.5 : 1}
                      strokeDasharray={isActiveConnection ? "none" : "3,3"}
                      opacity={isActiveConnection ? 0.75 : 0.4}
                    />
                  </g>
                );
              });
            })}

            {/* Draw animating communication packets */}
            {activePackets.map((pkt) => {
              const srcIdx = federatedUniverses.findIndex(u => u.id === pkt.from);
              const dstIdx = federatedUniverses.findIndex(u => u.id === pkt.to);
              if (srcIdx === -1 || dstIdx === -1) return null;

              const srcPos = getNodeCoordinates(pkt.from, srcIdx, federatedUniverses.length);
              const dstPos = getNodeCoordinates(pkt.to, dstIdx, federatedUniverses.length);

              // Calculate current position along the line
              const px = srcPos.x + (dstPos.x - srcPos.x) * (pkt.progress / 100);
              const py = srcPos.y + (dstPos.y - srcPos.y) * (pkt.progress / 100);

              const packetColors: Record<string, string> = {
                CONSENSUS_SYNC: '#34d399',
                TRADE_MANIFEST: '#38bdf8',
                IDENTITY_UPDATE: '#a78bfa',
                MIGRATION_VOTE: '#fbbf24'
              };

              const activeColor = packetColors[pkt.type] || '#10b981';

              return (
                <g key={pkt.id}>
                  {/* Pulse behind packet */}
                  <circle cx={px} cy={py} r={5} fill={activeColor} opacity={0.3} className="animate-ping" />
                  <circle cx={px} cy={py} r={3} fill={activeColor} />
                </g>
              );
            })}

            {/* Render Nodes */}
            {federatedUniverses.map((universe, idx) => {
              const pos = getNodeCoordinates(universe.id, idx, federatedUniverses.length);
              const isActive = universe.id === activeUniverseId;

              return (
                <g key={universe.id} className="cursor-pointer">
                  {/* Selection Ring */}
                  {isActive && (
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={18}
                      className="stroke-emerald-400 stroke-[1.5] fill-none animate-spin-slow"
                      strokeDasharray="4,4"
                    />
                  )}

                  {/* Core Node circle */}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={12}
                    className={`${
                      isActive
                        ? 'fill-emerald-400/20 stroke-emerald-400'
                        : 'fill-gal-gray-850 stroke-gal-gray-700 hover:stroke-gray-400'
                    } stroke-2 transition-all duration-300`}
                  />

                  {/* Active ping beacon */}
                  <circle
                    cx={pos.x - 6}
                    cy={pos.y - 6}
                    r={2.5}
                    className="fill-emerald-400"
                  />

                  {/* Planet indicator inside */}
                  <circle cx={pos.x} cy={pos.y} r={3} className="fill-white" />

                  {/* Label background */}
                  <rect
                    x={pos.x - 45}
                    y={pos.y + 16}
                    width={90}
                    height={18}
                    rx={3}
                    fill="#0a0e17"
                    stroke={isActive ? '#10b981' : '#1e2638'}
                    strokeWidth={isActive ? 1 : 0.5}
                  />

                  {/* Name label */}
                  <text
                    x={pos.x}
                    y={pos.y + 28}
                    className="text-[8px] font-mono font-medium fill-gray-300 text-center"
                    textAnchor="middle"
                  >
                    {universe.name}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Map Overlay Key */}
          <div className="absolute bottom-2 left-2 flex flex-wrap gap-x-3 gap-y-1 bg-gal-gray-900/95 border border-gal-gray-800/80 px-2 py-1.5 rounded text-[9px] font-mono text-gray-400 max-w-[90%] pointer-events-none">
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Consensus Sync
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" /> Trade Sync
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400" /> Identity Migrations
            </div>
          </div>
        </div>

        {/* Live Network Operations Status Feed */}
        <div className="flex flex-col h-80 bg-gal-gray-950 border border-gal-gray-800 rounded-xl p-4 overflow-hidden justify-between">
          <div className="border-b border-gal-gray-800 pb-2">
            <h4 className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5" /> Gossip Protocol Monitor
            </h4>
            <div className="text-[10px] text-gray-400 mt-1">Real-time federation network events.</div>
          </div>

          <div className="flex-1 overflow-y-auto my-2 space-y-2 pr-1 select-text">
            {activePackets.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center text-center p-3 text-gray-500">
                <p className="text-xs font-mono">No active inter-world packet headers routed yet.</p>
                <p className="text-[10px] mt-1 max-w-[150px]">Start building or send out exploratory star expeditions to generate activity streams!</p>
              </div>
            ) : (
              activePackets.map((pkt) => (
                <div key={pkt.id} className="text-[10px] font-mono bg-gal-gray-900 p-2 border border-gal-gray-800/80 rounded flex flex-col gap-0.5 animate-fade-in">
                  <div className="flex justify-between text-gray-300 font-semibold">
                    <span className="text-emerald-400 text-[9px]">{pkt.type}</span>
                    <span className="text-gray-500 text-[8px]">{Math.round(pkt.progress)}% RX</span>
                  </div>
                  <div className="text-[8px] text-gray-400 truncate mt-0.5">
                    Sender: <span className="text-gray-300">{pkt.from}</span>
                  </div>
                  <div className="text-[8px] text-gray-400 truncate">
                    Target: <span className="text-gray-300">{pkt.to}</span>
                  </div>
                  {/* Progress light indicator */}
                  <div className="w-full bg-gal-gray-950 h-1.0 mt-1 rounded-full overflow-hidden">
                    <div className="bg-emerald-400 h-full transition-all duration-100" style={{ width: `${pkt.progress}%` }} />
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-gal-gray-800 pt-2 text-[10px] font-mono text-gray-400 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> DNS Verified
            </span>
            <span className="text-emerald-400">Sync: 100%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
