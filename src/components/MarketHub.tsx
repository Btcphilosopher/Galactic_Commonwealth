/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ResourceState, MarketOrder } from '../types';
import { CircleDollarSign, ArrowLeftRight, TrendingUp, Pickaxe, Gem, Droplet, Clock, CheckCircle, Flame } from 'lucide-react';

interface MarketHubProps {
  resources: ResourceState;
  marketOrders: MarketOrder[];
  onTradeResource: (
    resourceType: 'metal' | 'crystal' | 'deuterium',
    tradeType: 'buy' | 'sell',
    amount: number,
    costCredits: number
  ) => void;
}

export const COMMODITY_RATES = {
  metal: { buy: 0.15, sell: 0.10 },
  crystal: { buy: 0.45, sell: 0.35 },
  deuterium: { buy: 0.85, sell: 0.70 }
};

export default function MarketHub({ resources, marketOrders, onTradeResource }: MarketHubProps) {
  const [selectedRes, setSelectedRes] = useState<'metal' | 'crystal' | 'deuterium'>('metal');
  const [tradeAction, setTradeAction] = useState<'buy' | 'sell'>('buy');
  const [tradeAmount, setTradeAmount] = useState<number>(1000);

  const rate = COMMODITY_RATES[selectedRes][tradeAction];
  const totalPrice = parseFloat((tradeAmount * rate).toFixed(2));

  // Determine affordability validation
  const isAffordable = () => {
    if (tradeAmount <= 0) return false;
    if (tradeAction === 'buy') {
      return resources.credits >= totalPrice;
    } else {
      // Selling
      if (selectedRes === 'metal') return resources.metal >= tradeAmount;
      if (selectedRes === 'crystal') return resources.crystal >= tradeAmount;
      if (selectedRes === 'deuterium') return resources.deuterium >= tradeAmount;
    }
    return false;
  };

  const handleExecuteTrade = () => {
    if (!isAffordable()) return;
    onTradeResource(selectedRes, tradeAction, tradeAmount, totalPrice);
    setTradeAmount(1000); // Reset
  };

  return (
    <div id="commodities-trading-floor" className="grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* LEFT COLUMN: Commodities trading terminal & pricing indices */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-gal-gray-900 border border-gal-gray-700/60 rounded-xl p-5 shadow-xl relative">
          <h4 className="text-sm font-mono text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-1.5 border-b border-gal-gray-800 pb-3">
            <ArrowLeftRight className="w-4 h-4 text-emerald-400" /> Commodities Exchange Terminal
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
            
            {/* Control Column */}
            <div className="space-y-4">
              {/* Buy vs Sell selector tabs */}
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase mb-2">TRADE DIRECTION</label>
                <div className="grid grid-cols-2 gap-1 bg-gal-gray-950 p-1.0 rounded-lg border border-gal-gray-850">
                  <button
                    onClick={() => { setTradeAction('buy'); }}
                    className={`py-1.5 rounded text-xs font-mono font-bold uppercase transition-all ${
                      tradeAction === 'buy'
                        ? 'bg-emerald-500 text-gal-gray-950 shadow'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    Buy Asset
                  </button>
                  <button
                    onClick={() => { setTradeAction('sell'); }}
                    className={`py-1.5 rounded text-xs font-mono font-bold uppercase transition-all ${
                      tradeAction === 'sell'
                        ? 'bg-emerald-500 text-gal-gray-950 shadow'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    Sell Asset
                  </button>
                </div>
              </div>

              {/* Resource selection */}
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase mb-2">COMMODITY SELECTOR</label>
                <div className="grid grid-cols-3 gap-1 bg-gal-gray-950 p-1.0 rounded-lg border border-gal-gray-850">
                  <button
                    onClick={() => setSelectedRes('metal')}
                    className={`py-2 rounded text-xs font-mono font-semibold flex flex-col items-center gap-1 transition-all ${
                      selectedRes === 'metal' ? 'bg-gal-gray-800/80 border border-emerald-500/30 text-emerald-400' : 'text-gray-400 border border-transparent'
                    }`}
                  >
                    <Pickaxe className="w-4 h-4 text-gray-400" />
                    <span>Metal</span>
                  </button>
                  <button
                    onClick={() => setSelectedRes('crystal')}
                    className={`py-2 rounded text-xs font-mono font-semibold flex flex-col items-center gap-1 transition-all ${
                      selectedRes === 'crystal' ? 'bg-gal-gray-800/80 border border-emerald-500/30 text-emerald-400' : 'text-gray-400 border border-transparent'
                    }`}
                  >
                    <Gem className="w-4 h-4 text-sky-450 text-sky-400" />
                    <span>Crystal</span>
                  </button>
                  <button
                    onClick={() => setSelectedRes('deuterium')}
                    className={`py-2 rounded text-xs font-mono font-semibold flex flex-col items-center gap-1 transition-all ${
                      selectedRes === 'deuterium' ? 'bg-gal-gray-800/80 border border-emerald-500/30 text-emerald-400' : 'text-gray-400 border border-transparent'
                    }`}
                  >
                    <Droplet className="w-4 h-4 text-emerald-400" />
                    <span>Fuel</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Calculations and execution */}
            <div className="bg-gal-gray-950 border border-gal-gray-850 rounded-xl p-4 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-gray-400 uppercase block">Trade Order Formulation</span>
                
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Unit Exchange Rate:</span>
                    <span className="text-white font-bold">{rate} Credits / unit</span>
                  </div>

                  <div className="flex justify-between items-center py-1">
                    <span className="text-gray-400">Transaction Qty:</span>
                    <input
                      type="number"
                      min="100"
                      max="100000"
                      step="100"
                      value={tradeAmount}
                      onChange={(e) => setTradeAmount(Math.max(0, parseInt(e.target.value) || 0))}
                      className="bg-gal-gray-900 border border-gal-gray-800 focus:border-emerald-500/50 outline-none text-white rounded text-center py-1 px-2 font-bold w-24 text-center"
                    />
                  </div>

                  <div className="flex justify-between border-t border-gal-gray-850 pt-2 text-sm">
                    <span className="text-gray-400">Contract Total:</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CircleDollarSign className="w-4 h-4 text-emerald-400" /> {totalPrice.toLocaleString()} Credits
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {/* Affordable error guards */}
                {!isAffordable() && tradeAmount > 0 && (
                  <div className="text-[9px] text-red-400 bg-red-500/10 border border-red-500/20 rounded p-1.5 text-center">
                    {tradeAction === 'buy' ? 'Insufficient credit reserves for this size buy order.' : 'Insufficient raw warehouse materials to deliver.'}
                  </div>
                )}

                <button
                  onClick={handleExecuteTrade}
                  disabled={!isAffordable()}
                  className={`w-full py-2.5 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-colors uppercase tracking-widest ${
                    isAffordable()
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-gal-gray-950 cursor-pointer shadow-lg shadow-emerald-500/5'
                      : 'bg-gal-gray-900 border border-gal-gray-800 text-gray-600 cursor-not-allowed'
                  }`}
                >
                  <TrendingUp className="w-4 h-4" /> Sign Trade Ledger
                </button>
              </div>

            </div>

          </div>

          {/* Pricing Indices Reference bar */}
          <div className="mt-5 border-t border-gal-gray-850 pt-4 text-xs font-mono text-gray-400 space-y-2">
            <span className="text-gray-500 uppercase text-[9px]">Sovereign Market Trading spreads</span>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-gal-gray-950 border border-gal-gray-850 rounded p-2 flex justify-between items-center">
                <span className="flex items-center gap-1"><Pickaxe className="w-3.5 h-3.5 text-gray-400" /> Metal</span>
                <span className="text-[10px] text-white">Bid: <strong className="text-emerald-400">0.10</strong> Ask: <strong className="text-sky-400">0.15</strong></span>
              </div>
              <div className="bg-gal-gray-950 border border-gal-gray-850 rounded p-2 flex justify-between items-center">
                <span className="flex items-center gap-1"><Gem className="w-3.5 h-3.5 text-sky-400" /> Crystal</span>
                <span className="text-[10px] text-white">Bid: <strong className="text-emerald-400">0.35</strong> Ask: <strong className="text-sky-400">0.45</strong></span>
              </div>
              <div className="bg-gal-gray-950 border border-gal-gray-850 rounded p-2 flex justify-between items-center">
                <span className="flex items-center gap-1"><Droplet className="w-3.5 h-3.5 text-emerald-400" /> Deuterium</span>
                <span className="text-[10px] text-white">Bid: <strong className="text-emerald-400">0.70</strong> Ask: <strong className="text-sky-400">0.85</strong></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Global Order Book Feed */}
      <div className="xl:col-span-1">
        <div id="federation-order-book-card" className="bg-gal-gray-900 border border-gal-gray-700/60 rounded-xl p-5 shadow-xl h-full flex flex-col overflow-hidden justify-between min-h-[400px]">
          <div>
            <h4 className="text-sm font-mono text-emerald-400 uppercase tracking-widest mb-2 flex items-center gap-1.5 border-b border-gal-gray-800 pb-3">
              <Clock className="w-4 h-4 text-emerald-400" /> Global Order Ledger
            </h4>
            <p className="text-[10px] text-gray-400 font-mono mb-4">Gossip synced buy/sell bids posted throughout federated domains.</p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 py-1 max-h-[290px]">
            {marketOrders.map((order) => {
              const resNames: Record<string, string> = { metal: 'Metal', crystal: 'Crystal', deuterium: 'Fuel' };
              const isSell = order.type === 'sell';

              return (
                <div key={order.id} className="bg-gal-gray-950 p-2.5 border border-gal-gray-800 rounded-lg flex items-center justify-between text-xs font-mono relative">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded leading-none uppercase ${
                        isSell ? 'bg-sky-500/10 text-sky-400 border border-sky-500/25' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                      }`}>
                        {order.type}
                      </span>
                      <span className="text-white font-bold">{order.amount.toLocaleString()} {resNames[order.resource]}</span>
                    </div>

                    <div className="text-[8px] text-gray-500 mt-1 flex gap-2">
                      <span>Server: <strong className="text-gray-400">{order.originUniverse}</strong></span>
                      <span>• {order.postedTime}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[9px] text-gray-550 block text-gray-500">Price/Unit</span>
                    <span className="text-white font-bold">{order.pricePerUnit} cr</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-gal-gray-800 pt-3 flex text-[9px] text-gray-400 justify-between items-center font-mono mt-4">
            <span className="flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Ledger Verified</span>
            <span className="text-right text-gray-500">API feed synced real-time</span>
          </div>

        </div>
      </div>

    </div>
  );
}
