import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { CLUB_MEMBERS } from './constants';
import { Schedule, PlayerStats, Match, ScheduleHistoryEntry } from './types';
import MemberSelector from './components/MemberSelector';
import ScheduleDisplay from './components/ScheduleDisplay';
import Loader from './components/Loader';
import { STATIC_SCHEDULES } from './staticSchedules';
import NumberAssigner from './components/NumberAssigner';
import Leaderboard from './components/Leaderboard';
import HistoryViewer from './components/HistoryViewer';

type AppStep = 'attendance' | 'number_assignment' | 'results';
type AttendanceStatus = 'attending' | 'absent' | 'undecided';

const APP_STATE_KEY = 'badmintonAppState';

// Define the shape of the state to be saved
interface SavedState {
  appStep: AppStep;
  attendance: [string, AttendanceStatus][];
  playerNumbers: [string, number][] | null;
  areNumbersAssigned: boolean;
  schedule: Schedule | null;
  cumulativeStats: Record<string, Omit<PlayerStats, 'rank'>>;
  scheduleHistory: ScheduleHistoryEntry[];
  isLeaderboardVisible: boolean;
}

// Function to get the default initial state
const getDefaultState = (): SavedState => ({
  appStep: 'attendance',
  attendance: CLUB_MEMBERS.map(m => [m.name, 'undecided' as AttendanceStatus]),
  playerNumbers: null,
  areNumbersAssigned: false,
  schedule: null,
  cumulativeStats: CLUB_MEMBERS.reduce((acc, member) => {
    acc[member.name] = { name: member.name, mp: 0, points: 0, pf: 0, pa: 0, pd: 0 };
    return acc;
  }, {} as Record<string, Omit<PlayerStats, 'rank'>>),
  scheduleHistory: [],
  isLeaderboardVisible: false,
});

// Function to load state from localStorage
const loadState = (): SavedState => {
  try {
    const savedStateJSON = localStorage.getItem(APP_STATE_KEY);
    if (savedStateJSON) {
      // Merge with default state to ensure all keys are present if the shape changes
      return { ...getDefaultState(), ...JSON.parse(savedStateJSON) };
    }
  } catch (e) {
    console.error("Could not load state from localStorage", e);
    // On error, clear the broken state
    localStorage.removeItem(APP_STATE_KEY);
  }
  return getDefaultState();
};


const App: React.FC = () => {
  // Load initial state once
  const initialState = useMemo(() => loadState(), []);

  // State hooks initialized from localStorage or defaults
  const [appStep, setAppStep] = useState<AppStep>(initialState.appStep);
  const [attendance, setAttendance] = useState<Map<string, AttendanceStatus>>(() => new Map(initialState.attendance));
  const [playerNumbers, setPlayerNumbers] = useState<Map<string, number> | null>(() => initialState.playerNumbers ? new Map(initialState.playerNumbers) : null);
  const [areNumbersAssigned, setAreNumbersAssigned] = useState<boolean>(initialState.areNumbersAssigned);
  const [schedule, setSchedule] = useState<Schedule | null>(initialState.schedule);
  const [cumulativeStats, setCumulativeStats] = useState<Record<string, Omit<PlayerStats, 'rank'>>>(initialState.cumulativeStats);
  const [scheduleHistory, setScheduleHistory] = useState<ScheduleHistoryEntry[]>(initialState.scheduleHistory);
  const [isLeaderboardVisible, setIsLeaderboardVisible] = useState<boolean>(initialState.isLeaderboardVisible);
  
  // Transient UI state (not saved)
  const [displayedLeaderboard, setDisplayedLeaderboard] = useState<PlayerStats[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [viewingHistorySchedule, setViewingHistorySchedule] = useState<ScheduleHistoryEntry | null>(null);
  
  // Effect to save state to localStorage whenever a persistent state value changes
  useEffect(() => {
    try {
      const stateToSave: SavedState = {
        appStep,
        attendance: Array.from(attendance.entries()),
        playerNumbers: playerNumbers ? Array.from(playerNumbers.entries()) : null,
        areNumbersAssigned,
        schedule,
        cumulativeStats,
        scheduleHistory,
        isLeaderboardVisible,
      };
      localStorage.setItem(APP_STATE_KEY, JSON.stringify(stateToSave));
    } catch (e) {
      console.error("Failed to save state to localStorage", e);
    }
  }, [appStep, attendance, playerNumbers, areNumbersAssigned, schedule, cumulativeStats, scheduleHistory, isLeaderboardVisible]);

  // Effect to sync state across tabs
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === APP_STATE_KEY && event.newValue && event.oldValue !== event.newValue) {
        try {
          const newState: SavedState = JSON.parse(event.newValue);
          setAppStep(newState.appStep);
          setAttendance(new Map(newState.attendance));
          setPlayerNumbers(newState.playerNumbers ? new Map(newState.playerNumbers) : null);
          setAreNumbersAssigned(newState.areNumbersAssigned);
          setSchedule(newState.schedule);
          setCumulativeStats(newState.cumulativeStats);
          setScheduleHistory(newState.scheduleHistory);
          setIsLeaderboardVisible(newState.isLeaderboardVisible);
        } catch (error) {
          console.error("Failed to parse state from storage event", error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const attendingPlayers = useMemo(() => 
    Array.from(attendance.entries())
      .filter(([, status]) => status === 'attending')
      .map(([name]) => name),
    [attendance]
  );
  
  const isAttendanceComplete = useMemo(() => 
    !Array.from(attendance.values()).some(status => status === 'undecided'),
    [attendance]
  );

  const handleUpdateLeaderboard = useCallback(() => {
    const statsArray = Object.values(cumulativeStats).map(stat => ({ ...stat, pd: stat.pf - stat.pa }));

    statsArray.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.pd !== a.pd) return b.pd - a.pd;
      if (b.pf !== a.pf) return b.pf - a.pf;
      if (a.mp !== b.mp) return a.mp - b.mp;
      return a.name.localeCompare(b.name);
    });
    
    setDisplayedLeaderboard(statsArray.map((stat, index) => ({ ...stat, rank: index + 1 })));
    setIsLeaderboardVisible(true);
  }, [cumulativeStats]);
  
  // When the app loads, if the leaderboard was visible, we need to recalculate and show it.
  useEffect(() => {
    if (isLeaderboardVisible) {
      handleUpdateLeaderboard();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only on initial mount


  const handleAttendanceChange = useCallback((name: string, status: 'attending' | 'absent') => {
    setAttendance(prev => new Map(prev).set(name, status));
  }, []);

  const handleMarkAllAttending = useCallback(() => {
    setAttendance(prev => {
        const newMap = new Map(prev);
        CLUB_MEMBERS.forEach(m => newMap.set(m.name, 'attending'));
        return newMap;
    });
  }, []);

  const handleResetAttendance = useCallback(() => {
     setAttendance(new Map(CLUB_MEMBERS.map(m => [m.name, 'undecided'])));
  }, []);


  const proceedToNumberAssignment = () => {
    setError(null);
    const playerCount = attendingPlayers.length;
    if (playerCount < 6 || playerCount > 11) {
      setError("Số người chơi phải từ 6 đến 11 người.");
      return;
    }
    setAppStep('number_assignment');
  };
  
  const handleAssignmentsChange = useCallback((assignments: Map<string, number>) => {
    setPlayerNumbers(assignments);
    const isComplete = attendingPlayers.length > 0 && assignments.size === attendingPlayers.length;
    setAreNumbersAssigned(isComplete);
  }, [attendingPlayers.length]);

  const returnToAttendance = () => {
    setAppStep('attendance');
    setError(null);
    setAreNumbersAssigned(false);
    setPlayerNumbers(null);
  };

  const resetApp = () => {
    // Archive the current session if it exists and has players
    if (schedule && attendingPlayers.length > 0) {
      const newHistoryEntry: ScheduleHistoryEntry = {
        week: scheduleHistory.length + 1,
        schedule: schedule,
        players: attendingPlayers,
        playerNumbers: playerNumbers,
      };
      setScheduleHistory(prev => [...prev, newHistoryEntry]);
    }

    // Reset for the new session, but keep cumulative stats and history
    const defaultSessionState = getDefaultState();
    setAttendance(new Map(defaultSessionState.attendance));
    setSchedule(defaultSessionState.schedule);
    setIsLoading(false);
    setError(null);
    setAppStep(defaultSessionState.appStep);
    setAreNumbersAssigned(defaultSessionState.areNumbersAssigned);
    // FIX: Correctly handle type mismatch. playerNumbers state is a Map, but defaultSessionState.playerNumbers is an array.
    setPlayerNumbers(defaultSessionState.playerNumbers ? new Map(defaultSessionState.playerNumbers) : null);
    setIsLeaderboardVisible(false);
    setDisplayedLeaderboard(null);
  };

  const handleScoreChange = useCallback((matchIndex: number, score1: number | null, score2: number | null) => {
    setSchedule(prevSchedule => {
      if (!prevSchedule) return null;
      const newSchedule = [...prevSchedule];
      newSchedule[matchIndex] = { ...newSchedule[matchIndex], score1, score2 };
      return newSchedule;
    });
  }, []);
  
  const updateStatsForMatch = (
      stats: Record<string, Omit<PlayerStats, 'rank'>>, 
      match: Match, 
      operation: 'add' | 'subtract'
  ) => {
    if (match.score1 === null || match.score2 === null) return stats;

    const multiplier = operation === 'add' ? 1 : -1;
    const { team1, team2, score1, score2 } = match;
    
    const team1Wins = score1 > score2;
    const winners = team1Wins ? team1 : team2;
    const losers = team1Wins ? team2 : team1;
    const winnerScore = Math.max(score1, score2);
    const loserScore = Math.min(score1, score2);
    
    const newStats = JSON.parse(JSON.stringify(stats));

    [...team1, ...team2].forEach(player => {
        if(newStats[player]) newStats[player].mp += (1 * multiplier);
    });

    winners.forEach(player => {
        if(newStats[player]) {
        newStats[player].points += (1 * multiplier);
        newStats[player].pf += (winnerScore * multiplier);
        newStats[player].pa += (loserScore * multiplier);
        }
    });
    
    losers.forEach(player => {
        if(newStats[player]) {
        newStats[player].pf += (loserScore * multiplier);
        newStats[player].pa += (winnerScore * multiplier);
        }
    });
    
    // Recalculate PD for all players
    Object.keys(newStats).forEach(playerName => {
        newStats[playerName].pd = newStats[playerName].pf - newStats[playerName].pa;
    });

    return newStats;
  };

  const handleConfirmScore = useCallback((matchIndex: number) => {
    const match = schedule?.[matchIndex];
    if (!match || match.score1 === null || match.score2 === null || match.score1 === match.score2) return;

    setCumulativeStats(prevStats => updateStatsForMatch(prevStats, match, 'add'));

    setSchedule(prevSchedule => {
      if (!prevSchedule) return null;
      const newSchedule = [...prevSchedule];
      newSchedule[matchIndex] = { ...match, confirmed: true };
      return newSchedule;
    });
  }, [schedule]);

  const handleEditScore = useCallback((matchIndex: number) => {
    const match = schedule?.[matchIndex];
    if (!match || !match.confirmed) return;

    setCumulativeStats(prevStats => updateStatsForMatch(prevStats, match, 'subtract'));

    setSchedule(prevSchedule => {
      if (!prevSchedule) return null;
      const newSchedule = [...prevSchedule];
      newSchedule[matchIndex] = { ...newSchedule[matchIndex], confirmed: false };
      return newSchedule;
    });
  }, [schedule]);
  
  const handleGenerateSchedule = () => {
    setError(null);
    if (!playerNumbers) {
      setError("Số của người chơi chưa được xác định.");
      return;
    }
    
    const playerCount = attendingPlayers.length;
    if (playerCount < 6) {
      setError("Cần ít nhất 6 người để tạo lịch. Buổi chơi đã bị huỷ.");
      return;
    }
    if (playerCount > 11) {
      setError("Hiện tại chỉ hỗ trợ tối đa 11 người chơi.");
      return;
    }

    setIsLoading(true);
    setAppStep('results');

    // Use a timeout to make the loader visible for a moment for better UX
    setTimeout(() => {
      try {
        const scheduleTemplate = STATIC_SCHEDULES[String(playerCount)];

        if (!scheduleTemplate) {
          throw new Error(`Không có lịch thi đấu mẫu cho ${playerCount} người.`);
        }

        const numberToPlayerMap = new Map<number, string>();
        playerNumbers.forEach((number, name) => {
          numberToPlayerMap.set(number, name);
        });

        if (numberToPlayerMap.size !== playerCount) {
          throw new Error('Lỗi khi khớp số với người chơi.');
        }

        const newSchedule: Match[] = scheduleTemplate.map(matchTemplate => {
          const team1Players = matchTemplate[0].map(pNum => {
            const name = numberToPlayerMap.get(pNum);
            if (!name) throw new Error(`Không tìm thấy người chơi cho số ${pNum}`);
            return name;
          });
          const team2Players = matchTemplate[1].map(pNum => {
            const name = numberToPlayerMap.get(pNum);
            if (!name) throw new Error(`Không tìm thấy người chơi cho số ${pNum}`);
            return name;
          });
          
          return {
            team1: [team1Players[0], team1Players[1]] as [string, string],
            team2: [team2Players[0], team2Players[1]] as [string, string],
            score1: null,
            score2: null,
            confirmed: false,
          };
        });

        setSchedule(newSchedule);
      } catch (err: any) {
        setError(err.message || "Đã xảy ra lỗi không xác định khi tạo lịch.");
        setAppStep('number_assignment'); // Go back if error
      } finally {
        setIsLoading(false);
      }
    }, 500); // 500ms delay for loader UX
  };
  
  const renderContent = () => {
    switch (appStep) {
      case 'attendance': {
        const isPlayerCountInvalid = attendingPlayers.length < 6 || attendingPlayers.length > 11;
        const proceedButtonText = !isAttendanceComplete ? 'Vui lòng điểm danh tất cả' :
                              attendingPlayers.length < 6 ? 'Cần ít nhất 6 người' :
                              attendingPlayers.length > 11 ? 'Tối đa 11 người' :
                              'Xác nhận & Chọn số';
        return (
          <div className="max-w-4xl mx-auto">
            <MemberSelector
              allMembers={CLUB_MEMBERS}
              attendance={attendance}
              onAttendanceChange={handleAttendanceChange}
              onMarkAllAttending={handleMarkAllAttending}
              onResetAll={handleResetAttendance}
            />
            <div className="mt-6 text-center">
              <p className="text-xl font-semibold mb-4">
                Số người tham gia: <span className="text-brand-primary text-2xl">{attendingPlayers.length}</span>
              </p>
              <button
                onClick={proceedToNumberAssignment}
                disabled={!isAttendanceComplete || isPlayerCountInvalid}
                className="bg-brand-primary hover:bg-teal-500 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-xl text-lg shadow-lg transform hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-teal-400"
              >
                {proceedButtonText}
              </button>
            </div>
          </div>
        );
      }
      case 'number_assignment':
        return (
          <div className="max-w-4xl mx-auto">
            <NumberAssigner
              players={attendingPlayers}
              onAssignmentsChange={handleAssignmentsChange}
              initialAssignments={playerNumbers}
            />
            <div className="mt-6 flex flex-col sm:flex-row justify-center gap-4">
               <button
                onClick={returnToAttendance}
                className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-8 rounded-xl text-lg shadow-lg transform hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-gray-500"
              >
                Quay lại
              </button>
              <button
                onClick={handleGenerateSchedule}
                disabled={!areNumbersAssigned}
                className="bg-brand-accent hover:bg-red-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-xl text-lg shadow-lg transform hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-red-400"
              >
                Tạo Lịch Thi Đấu
              </button>
            </div>
          </div>
        );

      case 'results':
        return (
          <>
            {isLoading && <Loader />}
            {error && <div className="text-center bg-red-900/80 backdrop-blur-sm border border-brand-accent p-4 rounded-xl max-w-2xl mx-auto text-white">{error}</div>}
            {schedule && (
              <ScheduleDisplay 
                schedule={schedule} 
                players={attendingPlayers}
                playerNumbers={playerNumbers}
                onScoreChange={handleScoreChange}
                onConfirmScore={handleConfirmScore}
                onEditScore={handleEditScore}
                onUpdateLeaderboard={handleUpdateLeaderboard}
              />
            )}
            {displayedLeaderboard && isLeaderboardVisible && (
              <Leaderboard 
                stats={displayedLeaderboard} 
                onClose={() => setIsLeaderboardVisible(false)}
              />
            )}
            <div className="text-center mt-8">
              <button
                onClick={resetApp}
                className="bg-brand-primary hover:bg-teal-500 text-white font-bold py-3 px-8 rounded-xl text-lg shadow-lg transform hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-teal-400"
              >
                Tạo Lịch Mới
              </button>
            </div>
             {scheduleHistory.length > 0 && (
              <div className="mt-12 max-w-4xl mx-auto">
                <h3 className="text-2xl font-bold text-center text-brand-primary mb-4">Lịch sử các tuần</h3>
                <div className="flex flex-wrap justify-center gap-4 p-4 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl">
                  {scheduleHistory.map((entry) => (
                    <button
                      key={entry.week}
                      onClick={() => setViewingHistorySchedule(entry)}
                      className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 transform hover:scale-105"
                    >
                      Xem lại Tuần {entry.week}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark font-sans p-4 sm:p-6 md:p-8">
      <div className="container mx-auto max-w-7xl">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-brand-light">
            Club Cầu Lông Anh Em IT
          </h1>
          <p className="text-lg text-brand-secondary mt-2">
            Công cụ chia cặp và tạo lịch thi đấu cầu lông hàng tuần
          </p>
        </header>

        <main>
          {error && appStep !== 'results' && <div className="text-center bg-red-900/80 backdrop-blur-sm border border-brand-accent p-4 rounded-xl max-w-2xl mx-auto text-white mb-4">{error}</div>}
          {renderContent()}
        </main>

        <footer className="text-center text-gray-500 mt-12 py-4 border-t border-slate-700">
            <p>&copy; {new Date().getFullYear()} Club Cầu Lông Anh Em IT.</p>
        </footer>
      </div>

      {viewingHistorySchedule && (
        <HistoryViewer
            scheduleEntry={viewingHistorySchedule}
            onClose={() => setViewingHistorySchedule(null)}
        />
      )}
    </div>
  );
};

export default App;
