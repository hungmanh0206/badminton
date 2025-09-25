import React from 'react';
import { PlayerStats } from '../types';

interface LeaderboardProps {
  stats: PlayerStats[];
  onClose: () => void;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ stats, onClose }) => {
  const headerClasses = "p-3 text-left text-sm font-bold text-brand-secondary uppercase tracking-wider";
  const cellClasses = "p-3 whitespace-nowrap";

  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-75 backdrop-blur-sm flex justify-center items-center z-50 p-4"
        onClick={onClose}
        aria-modal="true"
        role="dialog"
    >
      <div 
        className="bg-slate-800/80 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden w-full max-w-4xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()} // Prevent clicks inside from closing the modal
      >
        <div className="p-5 flex justify-between items-center border-b border-slate-700">
            <h2 className="text-2xl font-bold text-brand-primary">Bảng xếp hạng</h2>
            <button 
                onClick={onClose} 
                className="text-gray-400 hover:text-white text-3xl font-bold"
                aria-label="Close"
            >&times;</button>
        </div>
        
        <div className="overflow-y-auto">
          <table className="min-w-full divide-y divide-slate-700">
            <thead className="bg-slate-900/70 sticky top-0 backdrop-blur-sm">
              <tr>
                <th className={headerClasses}>Vị trí</th>
                <th className={headerClasses}>Tên</th>
                <th className={`${headerClasses} text-center`}>Điểm</th>
                <th className={`${headerClasses} text-center`}>Thắng</th>
                <th className={`${headerClasses} text-center`}>Thua</th>
                <th className={`${headerClasses} text-center`}>Hiệu số</th>
                <th className={`${headerClasses} text-center`}>Số trận</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {stats.map((player, index) => (
                <tr key={player.name} className={`transition-colors duration-200 ${index % 2 === 0 ? 'bg-slate-800/50' : 'bg-slate-800/20'} hover:bg-slate-700/50`}>
                  <td className={`${cellClasses} text-center font-bold text-xl`}>
                    <span className={`flex items-center justify-center w-8 h-8 mx-auto rounded-full ${
                        player.rank === 1 ? 'bg-yellow-500 text-slate-900' : 
                        player.rank === 2 ? 'bg-gray-400 text-slate-900' : 
                        player.rank === 3 ? 'bg-yellow-700 text-white' : 
                        'text-brand-light'
                    }`}>
                      {player.rank}
                    </span>
                  </td>
                  <td className={`${cellClasses} font-bold text-brand-light text-lg`}>
                    {player.name}
                  </td>
                  <td className={`${cellClasses} text-center font-extrabold text-brand-primary text-xl`}>{player.points}</td>
                  <td className={`${cellClasses} text-center text-green-400`}>{player.pf}</td>
                  <td className={`${cellClasses} text-center text-red-400`}>{player.pa}</td>
                  <td className={`${cellClasses} text-center font-bold ${player.pd >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {player.pd > 0 ? `+${player.pd}` : player.pd}
                  </td>
                  <td className={`${cellClasses} text-center`}>{player.mp}</td>
                </tr>
              ))}
            </tbody>
          </table>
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

export default Leaderboard;