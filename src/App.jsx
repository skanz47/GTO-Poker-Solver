import { useState, useEffect, useRef, useCallback } from 'react';
import useGameStore from './stores/gameStore';
import { getGTORecommendation } from './engine/gto';
import Header from './components/layout/Header';
import TabBar from './components/layout/TabBar';
import Footer from './components/layout/Footer';
import SessionSetup from './components/setup/SessionSetup';
import HoleCards from './components/input/HoleCards';
import CommunityCards from './components/input/CommunityCards';
import VillainAction from './components/input/VillainAction';
import PotInput from './components/input/PotInput';
import PokerTable from './components/display/PokerTable';
import ResultsPanel from './components/display/ResultsPanel';
import HandLog from './components/history/HandLog';
import LogForm from './components/history/LogForm';

export default function App() {
  const [activeTab, setActiveTab] = useState('solver');
  const [showSetup, setShowSetup] = useState(true);
  const [showLogForm, setShowLogForm] = useState(false);
  const workerRef = useRef(null);

  const sessionStarted = useGameStore((s) => s.sessionStarted);
  const holeCards = useGameStore((s) => s.holeCards);
  const communityCards = useGameStore((s) => s.communityCards);
  const calcRequestId = useGameStore((s) => s.calcRequestId);
  const playersInHand = useGameStore((s) => s.playersInHand);
  const potSize = useGameStore((s) => s.potSize);
  const betToCall = useGameStore((s) => s.betToCall);
  const stackSize = useGameStore((s) => s.stackSize);
  const position = useGameStore((s) => s.position);
  const bigBlind = useGameStore((s) => s.bigBlind);

  // Initialize web worker
  useEffect(() => {
    workerRef.current = new Worker(
      new URL('./workers/equityWorker.js', import.meta.url),
      { type: 'module' }
    );

    workerRef.current.onmessage = (event) => {
      const { type, requestId, result, handInfo, outs, street } = event.data;

      const currentRequestId = useGameStore.getState().calcRequestId;
      if (requestId !== currentRequestId) return;

      if (type === 'preliminary') {
        useGameStore.getState().setEquity(result);
      } else if (type === 'final') {
        const state = useGameStore.getState();
        state.setEquity(result);
        state.setIsCalculating(false);

        if (handInfo) state.setHandInfo(handInfo);
        if (outs) state.setOuts(outs);

        const totalOuts = outs ? outs.reduce((sum, o) => sum + o.outs, 0) : 0;
        const recommendation = getGTORecommendation({
          equity: result.win + result.tie * 0.5,
          potSize: state.potSize,
          betToCall: state.betToCall,
          stackSize: state.stackSize,
          position: state.position,
          street,
          numOpponents: state.playersInHand - 1,
          outs: totalOuts,
          bigBlind: state.bigBlind,
        });
        state.setGTORecommendation(recommendation);
        state.setCalcTimeMs(performance.now() - (state._calcStartTime || 0));
      }
    };

    return () => {
      if (workerRef.current) workerRef.current.terminate();
    };
  }, []);

  // Trigger equity calculation when inputs change
  useEffect(() => {
    const validHoleCards = holeCards.filter(Boolean);
    if (validHoleCards.length < 2) return;

    const validCommunity = communityCards.filter(Boolean);
    if (validCommunity.length !== 0 && validCommunity.length !== 3 && validCommunity.length !== 4 && validCommunity.length !== 5) return;

    const numOpponents = Math.max(1, playersInHand - 1);

    useGameStore.setState({ _calcStartTime: performance.now() });
    useGameStore.getState().setIsCalculating(true);

    const debounceTimer = setTimeout(() => { // 30ms debounce — fast enough for live play
      if (workerRef.current) {
        workerRef.current.postMessage({
          holeCards: validHoleCards,
          communityCards: validCommunity,
          numOpponents,
          requestId: calcRequestId,
        });
      }
    }, 30);

    return () => clearTimeout(debounceTimer);
  }, [holeCards, communityCards, calcRequestId, playersInHand]);

  // Recalculate GTO when pot/bet changes
  useEffect(() => {
    const state = useGameStore.getState();
    if (!state.equity) return;

    const totalOuts = state.outs ? state.outs.reduce((sum, o) => sum + o.outs, 0) : 0;
    const validCommunity = communityCards.filter(Boolean);
    let street = 'preflop';
    if (validCommunity.length === 3) street = 'flop';
    else if (validCommunity.length === 4) street = 'turn';
    else if (validCommunity.length === 5) street = 'river';

    const recommendation = getGTORecommendation({
      equity: state.equity.win + state.equity.tie * 0.5,
      potSize,
      betToCall,
      stackSize,
      position,
      street,
      numOpponents: Math.max(1, playersInHand - 1),
      outs: totalOuts,
      bigBlind,
    });
    state.setGTORecommendation(recommendation);
  }, [potSize, betToCall, stackSize, position, playersInHand, bigBlind, communityCards]);

  const handleEditSession = useCallback(() => setShowSetup(true), []);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#0B0E11' }}>
      <Header onEditSession={handleEditSession} />
      <TabBar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 overflow-auto">
        {activeTab === 'solver' ? (
          <div className="max-w-7xl mx-auto p-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Left column: Table visual + inputs */}
              <div className="space-y-3">
                <PokerTable />
                <HoleCards />
                <CommunityCards />
                <div className="grid grid-cols-2 gap-3">
                  <VillainAction />
                  <PotInput />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowLogForm(true)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer hover:opacity-90"
                    style={{ backgroundColor: '#10B981' }}
                  >
                    Log Hand & New Deal
                  </button>
                  <button
                    onClick={() => useGameStore.getState().newHand()}
                    className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    New Hand
                  </button>
                </div>
              </div>

              {/* Right column: Results */}
              <div>
                <ResultsPanel />
              </div>
            </div>
          </div>
        ) : (
          <HandLog />
        )}
      </main>

      <Footer />

      <SessionSetup
        isOpen={showSetup || !sessionStarted}
        onClose={() => {
          if (sessionStarted) setShowSetup(false);
        }}
      />

      <LogForm
        isOpen={showLogForm}
        onClose={() => setShowLogForm(false)}
      />
    </div>
  );
}
