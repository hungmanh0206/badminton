import React from 'react';
import { Schedule, Match } from '../types';
import { PencilIcon } from './icons/PencilIcon';
import { CheckIcon } from './icons/CheckIcon';

interface ScheduleDisplayProps {
  schedule: Schedule;
  players: string[];
  playerNumbers: Map<string, number> | null;
  onScoreChange: (matchIndex: number, score1: number | null, score2: number | null) => void;
  onConfirmScore: (matchIndex: number) => void;
  onEditScore: (matchIndex: number) => void;
  onUpdateLeaderboard: () => void;
}

export const PlayerDisplay: React.FC<{ name: string; number: number | undefined; }> = ({ name, number }) => (
    <div className="flex items-center justify-center gap-2">
      <span className="truncate">{name}</span>
      {number !== undefined && (
        <span className="flex-shrink-0 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-slate-600 rounded-full">
          {number}
        </span>
      )}
    </div>
);


const ScheduleDisplay: React.FC<ScheduleDisplayProps> = ({ schedule, players, playerNumbers, onScoreChange, onConfirmScore, onEditScore, onUpdateLeaderboard }) => {
  const playerMatchCounts = players.reduce((acc, player) => {
    acc[player] = 0;
    return acc;
  }, {} as Record<string, number>);

  schedule.forEach(match => {
    [...match.team1, ...match.team2].forEach(player => {
      if (player in playerMatchCounts) {
        playerMatchCounts[player]++;
      }
    });
  });
  
  const handleScoreInput = (matchIndex: number, team: 'team1' | 'team2', value: string, currentMatch: Match) => {
      let score = value === '' ? null : parseInt(value, 10);
      if (score !== null && !isNaN(score)) {
          if (score < 0) score = 0;
          if (score > 30) score = 30;
      } else {
          score = null;
      }
      
      const score1 = team === 'team1' ? score : currentMatch.score1;
      const score2 = team === 'team2' ? score : currentMatch.score2;
      onScoreChange(matchIndex, score1, score2);
  };

  return (
    <div className="mt-8 space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-center text-brand-primary mb-6">Lịch thi đấu</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {schedule.map((match, index) => {
            const { confirmed, score1, score2 } = match;
            const team1Wins = confirmed && score1! > score2!;
            const team2Wins = confirmed && score2! > score1!;

            const isConfirmDisabled = confirmed || score1 === null || score2 === null || score1 === score2;

            const getTeamClass = (isWinner: boolean) => {
              if (!confirmed) return 'p-2 rounded-lg transition-all duration-300';
              return isWinner
                ? 'p-2 rounded-lg bg-green-500/20 ring-2 ring-green-500 scale-105 transition-all duration-300'
                : 'p-2 rounded-lg opacity-60 transition-all duration-300';
            };
            
            return (
              <div key={index} className="bg-slate-800/60 backdrop-blur-sm border border-slate-700 rounded-xl shadow-lg p-5 transform hover:scale-[1.02] transition-transform duration-300 flex flex-col">
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold text-brand-secondary">
                    Trận {index + 1}
                    </h3>
                    {confirmed && (
                        <button 
                            onClick={() => onEditScore(index)}
                            className="p-1.5 bg-slate-600 hover:bg-slate-500 rounded-full text-white"
                            aria-label="Sửa tỉ số"
                        >
                           <PencilIcon className="w-4 h-4" />
                        </button>
                    )}
                </div>
                <div className="flex-grow flex items-center justify-around my-4 text-lg">
                  <div className={`text-center font-semibold space-y-1 ${getTeamClass(team1Wins)}`}>
                    <PlayerDisplay name={match.team1[0]} number={playerNumbers?.get(match.team1[0])} />
                    <PlayerDisplay name={match.team1[1]} number={playerNumbers?.get(match.team1[1])} />
                  </div>
                  <div className="flex items-center justify-center space-x-2">
                     <input
                        type="number"
                        min="0"
                        max="30"
                        value={score1 ?? ''}
                        onChange={e => handleScoreInput(index, 'team1', e.target.value, match)}
                        disabled={confirmed}
                        aria-label={`Score for ${match.team1.join(' and ')}`}
                        className="w-14 text-center bg-slate-900 border border-slate-600 rounded-lg py-1 text-2xl font-bold disabled:opacity-70 disabled:bg-slate-800 transition-all duration-200 ease-in-out focus:ring-2 focus:ring-brand-primary focus:border-transparent focus:scale-110"
                    />
                    <span className="font-bold text-brand-secondary text-2xl">-</span>
                     <input
                        type="number"
                        min="0"
                        max="30"
                        value={score2 ?? ''}
                        onChange={e => handleScoreInput(index, 'team2', e.target.value, match)}
                        disabled={confirmed}
                        aria-label={`Score for ${match.team2.join(' and ')}`}
                        className="w-14 text-center bg-slate-900 border border-slate-600 rounded-lg py-1 text-2xl font-bold disabled:opacity-70 disabled:bg-slate-800 transition-all duration-200 ease-in-out focus:ring-2 focus:ring-brand-primary focus:border-transparent focus:scale-110"
                    />
                    {!confirmed && (
                        <button 
                            onClick={() => onConfirmScore(index)}
                            disabled={isConfirmDisabled}
                            className="p-2 bg-green-600 hover:bg-green-500 rounded-full text-white disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-110 active:scale-95 ease-in-out"
                            aria-label="Xác nhận tỉ số"
                        >
                           <CheckIcon className="w-5 h-5" />
                        </button>
                    )}
                  </div>
                  <div className={`text-center font-semibold space-y-1 ${getTeamClass(team2Wins)}`}>
                    <PlayerDisplay name={match.team2[0]} number={playerNumbers?.get(match.team2[0])} />
                    <PlayerDisplay name={match.team2[1]} number={playerNumbers?.get(match.team2[1])} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="text-center mt-8">
        <button 
            onClick={onUpdateLeaderboard}
            className="bg-brand-accent hover:bg-red-700 text-white font-bold py-3 px-8 rounded-xl text-lg shadow-lg transform hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-red-400"
        >
            Cập nhật Bảng xếp hạng
        </button>
      </div>

      <div>
        <h3 className="text-2xl font-bold text-center text-brand-primary mt-8 mb-4">Thống kê số trận</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Object.entries(playerMatchCounts).map(([player, count]) => (
            <div key={player} className="bg-slate-700/50 border border-slate-600 rounded-xl p-3 text-center shadow">
              <p className="font-semibold text-brand-secondary">{player}</p>
              <p className={`text-2xl font-bold ${count === 4 ? 'text-green-400' : 'text-yellow-400'}`}>{count}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ScheduleDisplay;