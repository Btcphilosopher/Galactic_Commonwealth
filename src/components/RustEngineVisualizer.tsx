/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { EventStreamRecord, ResourceState, ShipBlueprint, BuildingInfo, ResearchItem } from '../types';
import { Database, Cpu, Command, RefreshCw, Brackets, Terminal, Network, ShieldCheck, Play } from 'lucide-react';

interface RustEngineVisualizerProps {
  eventStream: EventStreamRecord[];
  resources: ResourceState;
  ships: ShipBlueprint[];
  buildings: BuildingInfo[];
  research: ResearchItem[];
}

export default function RustEngineVisualizer({
  eventStream,
  resources,
  ships,
  buildings,
  research
}: RustEngineVisualizerProps) {
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  
  // States for API Explorer
  const [activeApiResponse, setActiveApiResponse] = useState<string>('// Select an API endpoint above and click Run to execute a query against the sovereign node.');
  const [apiLoading, setApiLoading] = useState(false);
  const [selectedApiEndpoint, setSelectedApiEndpoint] = useState<string>('GET_PLAYER_ME');

  const selectedEvent = eventStream.find(evt => evt.id === selectedEventId);

  // Triggering API requests
  const runMockApiCall = (endpoint: string) => {
    setApiLoading(true);
    setSelectedApiEndpoint(endpoint);

    setTimeout(() => {
      setApiLoading(false);
      let responseObj: any = {};

      switch (endpoint) {
        case 'GET_PLAYER_ME':
          responseObj = {
            status: "success",
            data: {
              player: {
                handle: "commander_sovereign",
                title: "Grand Marshal",
                capital_coords: "1:44:3",
                resources: {
                  metal: Math.round(resources.metal),
                  crystal: Math.round(resources.crystal),
                  deuterium: Math.round(resources.deuterium),
                  credits: Math.round(resources.credits),
                  data_points: Math.round(resources.dataPoints)
                },
                fleet_arsenal: ships.reduce((acc: any, s) => {
                  acc[s.type] = s.count;
                  return acc;
                }, {}),
                technologies: research.reduce((acc: any, r) => {
                  acc[r.id] = r.level;
                  return acc;
                }, {})
              }
            },
            node_locality: "rust_axum_executor_1a",
            latency_ms: 3
          };
          break;

        case 'GET_UNIVERSE_ALPHA':
          responseObj = {
            status: "success",
            data: {
              universe: {
                id: "universe-alpha",
                name: "Universe Alpha",
                core_server: "alpha-core-mmo.galacticcommonwealth.org",
                speed_multiplier: 1,
                pvp_combat_enabled: true,
                total_established_nodes: 4852,
                financial_conditions: {
                  economic_index: 1.05,
                  total_orderbook_buy_bids: 145000,
                  total_orderbook_sell_asks: 219000
                }
              }
            },
            node_locality: "rust_gossip_broker_3b",
            latency_ms: 12
          };
          break;

        case 'GET_FEDERATION_ACTOR':
          responseObj = {
            "@context": "https://www.w3.org/ns/activitystreams",
            "type": "Group",
            "id": "https://federation.galacticcommonwealth.org/actor/universe-alpha",
            "preferredUsername": "universe-alpha",
            "name": "Sovereign Capitol Domain (Alpha)",
            "summary": "The main sector aggregate registry node inside Galactic Commonwealth federation.",
            "inbox": "https://federation.galacticcommonwealth.org/actor/universe-alpha/inbox",
            "outbox": "https://federation.galacticcommonwealth.org/actor/universe-alpha/outbox",
            "publicKey": {
              "id": "https://federation.galacticcommonwealth.org/actor/universe-alpha#main-key",
              "owner": "https://federation.galacticcommonwealth.org/actor/universe-alpha",
              "publicKeyPem": "-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAq8y49kX7N1X...[RSA-4096-SIGNATURE-KEY-STRUCTURE]...\n-----END PUBLIC KEY-----\n"
            }
          };
          break;

        default:
          responseObj = { error: "Unknown endpoint parameter." };
      }

      setActiveApiResponse(JSON.stringify(responseObj, null, 2));
    }, 450);
  };

  return (
    <div id="rust-architecture-panel" className="space-y-6">

      {/* SECTION 1: System Diagram (Architecture visual representation) */}
      <div className="bg-gal-gray-900 border border-gal-gray-700/60 rounded-xl p-5 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl -z-10" />

        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="flex items-center gap-1">
              <span className="p-1 text-[9px] font-mono tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                RUST BACKEND SCHEMATIC
              </span>
            </div>
            <h3 className="text-lg font-display font-bold text-white mt-2">
              Event-Sourcing CQRS & Tokio Simulation Engine
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              The game state is a projection of a permanent log of events. Command processes validate state changes, queries read fast cached projections.
            </p>
          </div>
        </div>

        {/* Dynamic ASCII-styled ASCII or Box nodes showcasing backend loops */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono relative z-10 select-none">
          
          <div className="bg-gal-gray-950 p-3.5 rounded-lg border border-gal-gray-850 flex flex-col justify-between">
            <div>
              <span className="text-emerald-400 text-[9px] uppercase tracking-wider block font-bold">1. Gateway API</span>
              <p className="text-[10px] text-gray-400 mt-1">AXUM router validates incoming JSON payloads on TCP socket streams.</p>
            </div>
            <div className="border border-gal-gray-805 mt-3 py-1 bg-gal-gray-900 text-center text-[10px] rounded text-emerald-400 font-semibold">
              axum::Router
            </div>
          </div>

          <div className="bg-gal-gray-950 p-3.5 rounded-lg border border-gal-gray-850 flex flex-col justify-between">
            <div>
              <span className="text-sky-400 text-[9px] uppercase tracking-wider block font-bold">2. CQRS Command</span>
              <p className="text-[10px] text-gray-400 mt-1">Tokio worker threads dispatch commands into state verification loops.</p>
            </div>
            <div className="border border-gal-gray-805 mt-3 py-1 bg-gal-gray-900 text-center text-[10px] rounded text-sky-450 text-sky-400 font-semibold">
              tokio::spawn
            </div>
          </div>

          <div className="bg-gal-gray-950 p-3.5 rounded-lg border border-gal-gray-850 flex flex-col justify-between">
            <div>
              <span className="text-indigo-400 text-[9px] uppercase tracking-wider block font-bold">3. Database Log</span>
              <p className="text-[10px] text-gray-400 mt-1">Events are appended permanently into a write-once PostgreSQL database.</p>
            </div>
            <div className="border border-gal-gray-805 mt-3 py-1 bg-gal-gray-900 text-center text-[10px] rounded text-indigo-400 font-semibold">
              PostgreSQL / SQLx
            </div>
          </div>

          <div className="bg-gal-gray-950 p-3.5 rounded-lg border border-gal-gray-850 flex flex-col justify-between">
            <div>
              <span className="text-pink-400 text-[9px] uppercase tracking-wider block font-bold">4. Query Cache</span>
              <p className="text-[10px] text-gray-400 mt-1">Derived aggregate projection states are loaded fast from memory cache databases.</p>
            </div>
            <div className="border border-gal-gray-805 mt-3 py-1 bg-gal-gray-900 text-center text-[10px] rounded text-pink-450 text-pink-400 font-semibold">
              Redis Projection
            </div>
          </div>

        </div>
      </div>

      {/* SECTION 2: Split columns - Event Stream Ledger and API sandbox explorer */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Live Event stream append logger */}
        <div id="rust-event-log-ledger" className="bg-gal-gray-900 border border-gal-gray-700/60 rounded-xl p-5 shadow-xl flex flex-col justify-between min-h-[420px] overflow-hidden">
          <div>
            <h4 className="text-sm font-mono text-emerald-400 uppercase tracking-widest mb-2 flex items-center gap-1.5 border-b border-gal-gray-800 pb-3">
              <Command className="w-4 h-4 text-emerald-400 animate-spin-slow" /> Postgres Event Sourcing Ledger
            </h4>
            <p className="text-[10px] text-gray-400 font-mono mb-4">Click on any compiled sector event record below to decrypt its raw JSON state diff.</p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[290px]">
            {eventStream.map((evt) => (
              <div
                key={evt.id}
                onClick={() => setSelectedEventId(evt.id === selectedEventId ? null : evt.id)}
                className={`p-2.5 border rounded-lg cursor-pointer transition-all duration-200 text-xs font-mono relative ${
                  evt.id === selectedEventId
                    ? 'bg-emerald-500/[0.04] border-emerald-500 shadow'
                    : 'bg-gal-gray-950 border-gal-gray-850 hover:border-gal-gray-800'
                }`}
              >
                <div className="flex justify-between items-start font-semibold">
                  <span className="text-white text-[11px] truncate max-w-[160px]">{evt.eventType}</span>
                  <span className="text-emerald-400 text-[10px] shrink-0 font-normal">{evt.commandName}()</span>
                </div>

                <div className="flex justify-between text-[9px] text-gray-500 mt-1">
                  <span>Relay: <strong className="text-gray-400">{evt.processedByNode}</strong></span>
                  <span>{new Date(evt.timestamp).toLocaleTimeString()}</span>
                </div>

                {/* Expanded state payload detail */}
                {evt.id === selectedEventId && (
                  <div className="bg-black/95 border border-gal-gray-800 p-3 rounded mt-2 text-[9px] text-emerald-300 leading-normal select-text relative z-10">
                    <pre className="overflow-x-auto select-all">{JSON.stringify(JSON.parse(evt.payload), null, 2)}</pre>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-gal-gray-800 mt-4 pt-3 text-[10px] font-mono text-gray-500 flex justify-between">
            <span>Aggregates: <strong>ColonyCapital</strong></span>
            <span>Gossip protocol active</span>
          </div>
        </div>

        {/* API Sandbox console */}
        <div id="api-sandbox-card" className="bg-gal-gray-900 border border-gal-gray-700/60 rounded-xl p-5 shadow-xl flex flex-col justify-between min-h-[420px] overflow-hidden">
          <div>
            <h4 className="text-sm font-mono text-emerald-400 uppercase tracking-widest mb-2 flex items-center gap-1.5 border-b border-gal-gray-800 pb-3">
              <Terminal className="w-4 h-4 text-emerald-400" /> Decentralized API Explorer (Swagger)
            </h4>
            <p className="text-[10px] text-gray-400 font-mono mb-4">Click to query live API endpoints to fetch structured game JSONs from the cluster.</p>
          </div>

          <div className="space-y-3">
            {/* Quick URL parameters choices list */}
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => runMockApiCall('GET_PLAYER_ME')}
                className={`py-1 px-2.5 rounded font-mono text-[9px] border hover:border-emerald-500/50 transition-colors uppercase ${
                  selectedApiEndpoint === 'GET_PLAYER_ME'
                    ? 'bg-emerald-500/10 border-emerald-500/80 text-emerald-400 font-bold'
                    : 'bg-gal-gray-950 border-gal-gray-850 text-gray-400'
                }`}
              >
                /api/v1/player/me
              </button>

              <button
                onClick={() => runMockApiCall('GET_UNIVERSE_ALPHA')}
                className={`py-1 px-2.5 rounded font-mono text-[9px] border hover:border-emerald-500/50 transition-colors uppercase ${
                  selectedApiEndpoint === 'GET_UNIVERSE_ALPHA'
                    ? 'bg-emerald-500/10 border-emerald-500/80 text-emerald-400 font-bold'
                    : 'bg-gal-gray-950 border-gal-gray-850 text-gray-400'
                }`}
              >
                /api/v1/universe/alpha
              </button>

              <button
                onClick={() => runMockApiCall('GET_FEDERATION_ACTOR')}
                className={`py-1 px-2.5 rounded font-mono text-[9px] border hover:border-emerald-500/50 transition-colors uppercase ${
                  selectedApiEndpoint === 'GET_FEDERATION_ACTOR'
                    ? 'bg-emerald-500/10 border-emerald-500/80 text-emerald-400 font-bold'
                    : 'bg-gal-gray-950 border-gal-gray-850 text-gray-400'
                }`}
              >
                /activitypub/actor
              </button>
            </div>

            {/* Render Sandbox visual output console */}
            <div className="bg-black/95 border border-gal-gray-800 rounded-lg p-3.5 h-[210px] overflow-y-auto relative text-left">
              {apiLoading ? (
                <div className="h-full flex items-center justify-center p-6 text-emerald-400 font-mono text-[10px] gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" /> Running query on Axum routing tree...
                </div>
              ) : (
                <pre className="font-mono text-[9px] text-emerald-400 leading-normal overflow-x-auto whitespace-pre-wrap select-all select-text">
                  {activeApiResponse}
                </pre>
              )}
            </div>
          </div>

          <div className="border-t border-gal-gray-800 mt-4 pt-3 flex text-[10px] font-mono text-gray-400 justify-between">
            <span className="flex items-center gap-1 text-emerald-400"><ShieldCheck className="w-3.5 h-3.5" /> Client SDK signed</span>
            <span className="text-gray-500">HTTPS protocol core</span>
          </div>
        </div>

      </div>

    </div>
  );
}
