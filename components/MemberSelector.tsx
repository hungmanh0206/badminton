import React from 'react';
import { Member } from '../types';

type AttendanceStatus = 'attending' | 'absent' | 'undecided';

interface MemberSelectorProps {
  allMembers: Member[];
  attendance: Map<string, AttendanceStatus>;
  onAttendanceChange: (name: string, status: 'attending' | 'absent') => void;
  onMarkAllAttending: () => void;
  onResetAll: () => void;
}

const MemberSelector: React.FC<MemberSelectorProps> = ({ allMembers, attendance, onAttendanceChange, onMarkAllAttending, onResetAll }) => {
  const getButtonClass = (isActive: boolean) => {
    return isActive
      ? 'ring-2 ring-offset-2 ring-offset-slate-800'
      : 'opacity-60 hover:opacity-100';
  };

  const getStatusClass = (status: AttendanceStatus | undefined) => {
    switch (status) {
        case 'attending':
            return 'bg-green-900/50 border-2 border-green-500';
        case 'absent':
            return 'bg-red-900/50 border-2 border-red-500';
        default:
            return 'bg-slate-700/50 border-2 border-slate-600';
    }
  };


  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-brand-primary mb-4">Điểm danh thành viên</h2>
      <p className="text-brand-secondary mb-6">Chọn những thành viên sẽ tham gia buổi chơi hôm nay.</p>
      <div className="flex space-x-4 mb-6">
        <button onClick={onMarkAllAttending} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
          Tất cả tham gia
        </button>
        <button onClick={onResetAll} className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
          Đặt lại
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {allMembers.map((member) => {
          const status = attendance.get(member.name);
          return (
            <div
              key={member.id}
              className={`p-3 rounded-xl flex flex-col items-center justify-between text-center shadow-md ${getStatusClass(status)} transition-colors duration-300`}
            >
              <span className="font-semibold text-md text-brand-light mb-3 truncate w-full">{member.name}</span>
              <div className="flex items-center space-x-2">
                <button
                  aria-label={`Mark ${member.name} as attending`}
                  onClick={() => onAttendanceChange(member.name, 'attending')}
                  className={`w-10 h-10 flex items-center justify-center bg-green-600 hover:bg-green-500 rounded-full text-white text-xl font-bold transition-all duration-200 ${getButtonClass(status === 'attending')} ring-green-500`}
                >
                  ✓
                </button>
                <button
                   aria-label={`Mark ${member.name} as absent`}
                  onClick={() => onAttendanceChange(member.name, 'absent')}
                  className={`w-10 h-10 flex items-center justify-center bg-red-600 hover:bg-red-500 rounded-full text-white text-xl font-bold transition-all duration-200 ${getButtonClass(status === 'absent')} ring-red-500`}
                >
                  ✗
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  );
};

export default MemberSelector;