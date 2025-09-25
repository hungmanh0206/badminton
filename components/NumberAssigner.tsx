import React, { useState, useMemo, useEffect, useCallback } from 'react';

interface NumberAssignerProps {
  players: string[];
  onAssignmentsChange: (assignments: Map<string, number>) => void;
  initialAssignments: Map<string, number> | null;
}

const NumberAssigner: React.FC<NumberAssignerProps> = ({ players, onAssignmentsChange, initialAssignments }) => {
  const [assignments, setAssignments] = useState<Map<string, number | null>>(() => {
    const initialMap = new Map(players.map(p => [p, null]));
    if (initialAssignments) {
        initialAssignments.forEach((num, player) => {
            if (initialMap.has(player)) {
                initialMap.set(player, num);
            }
        });
    }
    return initialMap;
  });
  const [spinningPlayer, setSpinningPlayer] = useState<string | null>(null);

  const totalPlayers = players.length;
  const numberOptions = useMemo(() => Array.from({ length: totalPlayers }, (_, i) => i + 1), [totalPlayers]);
  
  const assignedNumbers = useMemo(() =>
    new Set(Array.from(assignments.values()).filter((v): v is number => v !== null)), 
  [assignments]);
  
  useEffect(() => {
    const completeAssignments = new Map<string, number>();
    assignments.forEach((num, player) => {
      if (num !== null) {
        completeAssignments.set(player, num);
      }
    });
    onAssignmentsChange(completeAssignments);
  }, [assignments, onAssignmentsChange]);

  const handleSpin = useCallback((player: string) => {
    if (spinningPlayer || assignments.get(player) !== null) {
      return;
    }

    setSpinningPlayer(player);

    const availableNumbers = numberOptions.filter(n => !assignedNumbers.has(n));
    const spinInterval = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * availableNumbers.length);
        setAssignments(prev => new Map(prev).set(player, availableNumbers[randomIndex]));
    }, 100);

    setTimeout(() => {
      clearInterval(spinInterval);
      const finalRandomIndex = Math.floor(Math.random() * availableNumbers.length);
      const finalNumber = availableNumbers[finalRandomIndex];
      setAssignments(prev => new Map(prev).set(player, finalNumber));
      setSpinningPlayer(null);
    }, 2000); // Spin for 2 seconds

  }, [spinningPlayer, assignments, numberOptions, assignedNumbers]);

  const handleReset = useCallback(() => {
    setAssignments(new Map(players.map(p => [p, null])));
  }, [players]);

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-brand-primary">Quay số may mắn</h2>
        <button onClick={handleReset} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
          Đặt lại
        </button>
      </div>
      <p className="text-brand-secondary mb-6">Lần lượt quay số cho từng người chơi để xác định thứ tự.</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {players.map(player => {
          const assignedNumber = assignments.get(player);
          const isSpinning = spinningPlayer === player;
          const hasNumber = assignedNumber !== null;

          return (
            <div key={player} className="bg-slate-700/50 border border-slate-600 p-4 rounded-xl flex flex-col items-center justify-between shadow-md aspect-square">
              <span className="font-bold text-lg text-brand-light text-center">{player}</span>
              <div className="flex-grow flex items-center justify-center my-2">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center text-4xl font-extrabold transition-colors duration-200 ${hasNumber && !isSpinning ? 'bg-brand-primary text-white shadow-lg' : 'bg-slate-600 text-brand-secondary'}`}>
                  {isSpinning || hasNumber ? assignedNumber : '?'}
                </div>
              </div>
              <button
                onClick={() => handleSpin(player)}
                disabled={spinningPlayer !== null || hasNumber}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-500 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-lg transition duration-300"
              >
                {hasNumber ? 'Đã có số' : 'Quay số'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NumberAssigner;