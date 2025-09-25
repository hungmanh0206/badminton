import React from 'react';
import { ScheduleHistoryEntry } from '../types';
import { PlayerDisplay } from './ScheduleDisplay';

interface HistoryViewerProps {
  scheduleEntry: ScheduleHistoryEntry;
  onClose: () => void;
}

const HistoryViewer: React.FC<HistoryViewerProps> = ({ scheduleEntry, onClose }) => {
  const { week, schedule, playerNumbers } = scheduleEntry;

  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-75 backdrop-blur-sm flex justify-center items-center z-50 p-4"
        onClick={onClose}
        aria-modal="true"
        role="dialog"
    >
      <div 
        className="bg-slate-800/80 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden w-full max-w-4xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5 flex justify-between items-center border-b border-slate-700">
            <h2 className="text-2xl font-bold text-brand-primary">Kết quả Tuần {week}</h2>
            <button 
                onClick={onClose} 
                className="text-gray-400 hover:text-white text-3xl font-bold"
                aria-label="Close"
            >&times;</button>
        </div>
        
        <div className="overflow-y-auto p-4 sm:p-6">
          <div className="min-w-full bg-slate-900/50 rounded-xl overflow-hidden border border-slate-700">
            {/* Table Header */}
            <div className="hidden md:flex bg-slate-700/50 text-brand-secondary uppercase text-sm font-bold tracking-wider">
              <div className="p-3 w-1/5 text-center">Trận</div>
              <div className="p-3 w-2/5 text-center">Đội A</div>
              <div className="p-3 w-1/5 text-center">Tỉ số</div>
              <div className="p-3 w-2/5 text-center">Đội B</div>
            </div>
            
            {/* Table Body */}
            <div>
              {schedule.map((match, index) => {
                const { score1, score2 } = match;
                const confirmed = score1 !== null && score2 !== null;
                const team1Wins = confirmed && score1 > score2;
                const team2Wins = confirmed && score2 > score1;

                const getTeamClass = (isWinner: boolean) => {
                  if (!confirmed) return 'opacity-80';
                  return isWinner ? 'font-bold text-green-400' : 'opacity-60';
                };

                return (
                  <div key={index} className="flex flex-col md:flex-row items-center border-b border-slate-700 last:border-b-0 py-3 md:py-0 hover:bg-slate-800/50 transition-colors duration-200">
                    <div className="md:p-3 md:w-1/5 text-center font-bold text-brand-secondary">
                        <span className="md:hidden font-semibold text-lg mb-2">Trận {index + 1}</span>
                        <span className="hidden md:inline text-lg">{index + 1}</span>
                    </div>

                    <div className="w-full flex md:w-4/5 items-center justify-around md:justify-between mt-2 md:mt-0">
                      <div className={`p-2 md:w-1/2 flex flex-col items-center justify-center space-y-1 ${getTeamClass(team1Wins)}`}>
                          <PlayerDisplay name={match.team1[0]} number={playerNumbers?.get(match.team1[0])} />
                          <PlayerDisplay name={match.team1[1]} number={playerNumbers?.get(match.team1[1])} />
                      </div>

                      <div className="p-2 md:w-1/4 text-center text-2xl font-bold text-brand-light flex items-center justify-center">
                         <span className="w-10 text-center">{score1 ?? '-'}</span>
                         <span className="mx-2 text-gray-500 text-xl">vs</span>
                         <span className="w-10 text-center">{score2 ?? '-'}</span>
                      </div>
                      
                      <div className={`p-2 md:w-1/2 flex flex-col items-center justify-center space-y-1 ${getTeamClass(team2Wins)}`}>
                          <PlayerDisplay name={match.team2[0]} number={playerNumbers?.get(match.team2[0])} />
                          <PlayerDisplay name={match.team2[1]} number={playerNumbers?.get(match.team2[1])} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-slate-700 text-right">
            <button
                onClick={onClose}
                className="bg-brand-primary hover:bg-teal-500 text-white font-bold py-2 px-6 rounded-xl transition-colors"
            >
                Đóng
            </button>
        </div>
      </div>
    </div>
  );
};

export default HistoryViewer;