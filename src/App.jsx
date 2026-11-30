import React, { useState, useEffect } from 'react';
import {
  Flame,
  Trophy,
  Zap,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Dumbbell,
  Brain,
  Shield,
  Heart,
  Calendar,
  RefreshCw,
} from 'lucide-react';

const STORAGE_KEY = 'life_reset_app_data_v1';

const STAT_META = {
  STR: { label: '체력 (STR)', color: 'bg-rose-500', text: 'text-rose-400', icon: Dumbbell },
  INT: { label: '지성 (INT)', color: 'bg-sky-500', text: 'text-sky-400', icon: Brain },
  WIL: { label: '절제 (WIL)', color: 'bg-violet-500', text: 'text-violet-400', icon: Shield },
  VIT: { label: '활력 (VIT)', color: 'bg-emerald-500', text: 'text-emerald-400', icon: Heart },
};

const DEFAULT_QUESTS = [
  { id: 'q1', title: '기상 직후 물 한 잔 마시기 & 이불 정리', stat: 'VIT', xp: 20, completed: false },
  { id: 'q2', title: '30분 이상 근력 또는 유산소 운동하기', stat: 'STR', xp: 40, completed: false },
  { id: 'q3', title: '책 읽기 또는 전공/코딩 공부 1시간', stat: 'INT', xp: 40, completed: false },
  { id: 'q4', title: '취침 1시간 전 스마트폰 멀리하기', stat: 'WIL', xp: 30, completed: false },
];

const INITIAL_DATA = {
  level: 1,
  xp: 0,
  streak: 0,
  stats: { STR: 10, INT: 10, WIL: 10, VIT: 10 },
  quests: DEFAULT_QUESTS,
  weeklyHistory: [false, false, false, false, false, false, false],
};

function getTitleByLevel(level) {
  if (level >= 20) return '라이프 리셋 마스터';
  if (level >= 12) return '초월적 자기통제자';
  if (level >= 7) return '흔들리지 않는 수행자';
  if (level >= 3) return '루틴 개척자';
  return '각성 초보자';
}

export default function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_DATA;
    } catch {
      return INITIAL_DATA;
    }
  });

  const [newQuestTitle, setNewQuestTitle] = useState('');
  const [newQuestStat, setNewQuestStat] = useState('STR');
  const [newQuestXp, setNewQuestXp] = useState(30);

  // 뽀모도로 타이머 (25분 = 1500초)
  const POMODORO_SECONDS = 25 * 60;
  const [secondsLeft, setSecondsLeft] = useState(POMODORO_SECONDS);
  const [isRunning, setIsRunning] = useState(false);

  // 레벨업 축하 모달
  const [levelUpModal, setLevelUpModal] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('로컬 스토리지 저장 실패:', e);
    }
  }, [data]);

  const gainRewards = (xpGain, statKey, statGain = 2) => {
    setData((prev) => {
      let currentLevel = prev.level;
      let currentXp = prev.xp + xpGain;
      let leveledUp = false;

      while (currentXp >= currentLevel * 100) {
        currentXp -= currentLevel * 100;
        currentLevel += 1;
        leveledUp = true;
      }

      if (leveledUp) {
        setLevelUpModal(currentLevel);
      }

      return {
        ...prev,
        level: currentLevel,
        xp: currentXp,
        stats: {
          ...prev.stats,
          [statKey]: (prev.stats[statKey] || 10) + statGain,
        },
      };
    });
  };

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          gainRewards(50, 'WIL', 3);
          return POMODORO_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  const toggleQuest = (questId) => {
    const target = data.quests.find((q) => q.id === questId);
    if (!target) return;

    const nextCompleted = !target.completed;
    setData((prev) => ({
      ...prev,
      quests: prev.quests.map((q) =>
        q.id === questId ? { ...q, completed: nextCompleted } : q
      ),
    }));

    if (nextCompleted) {
      gainRewards(target.xp, target.stat, 2);
    } else {
      setData((prev) => ({
        ...prev,
        xp: Math.max(0, prev.xp - target.xp),
        stats: {
          ...prev.stats,
          [target.stat]: Math.max(10, prev.stats[target.stat] - 2),
        },
      }));
    }
  };

  const handleAddQuest = (e) => {
    e.preventDefault();
    if (!newQuestTitle.trim()) return;
    const newItem = {
      id: `q_${Date.now()}`,
      title: newQuestTitle.trim(),
      stat: newQuestStat,
      xp: Number(newQuestXp),
      completed: false,
    };
    setData((prev) => ({
      ...prev,
      quests: [...prev.quests, newItem],
    }));
    setNewQuestTitle('');
  };

  const deleteQuest = (questId) => {
    setData((prev) => ({
      ...prev,
      quests: prev.quests.filter((q) => q.id !== questId),
    }));
  };

  const handleNewDay = () => {
    const completedCount = data.quests.filter((q) => q.completed).length;
    const isDaySuccess = data.quests.length > 0 && completedCount === data.quests.length;

    setData((prev) => ({
      ...prev,
      streak: isDaySuccess ? prev.streak + 1 : 0,
      weeklyHistory: [...prev.weeklyHistory.slice(1), isDaySuccess],
      quests: prev.quests.map((q) => ({ ...q, completed: false })),
    }));
  };

  const requiredXp = data.level * 100;
  const xpPercent = Math.min(100, Math.round((data.xp / requiredXp) * 100));
  const completedCount = data.quests.filter((q) => q.completed).length;
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16 selection:bg-indigo-500 selection:text-white">
      {/* 상단 헤더 & 플레이어 상태창 */}
      <div className="max-w-xl mx-auto px-4 pt-6 space-y-5">
        <header className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-400 fill-indigo-400" />
              <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
                LIFE RESET
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">현실 게이미피케이션 루틴 시스템</p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full">
            <Flame className={`w-4 h-4 ${data.streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-slate-600'}`} />
            <span className="text-sm font-bold text-slate-200">{data.streak}일 연속</span>
          </div>
        </header>

        {/* 레벨 & 경험치 카드 */}
        <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 mb-1">
                {getTitleByLevel(data.level)}
              </span>
              <h2 className="text-2xl font-black text-white">LV. {data.level}</h2>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-400">다음 레벨까지</span>
              <p className="text-sm font-bold text-indigo-400">
                {data.xp} / {requiredXp} XP
              </p>
            </div>
          </div>

          <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${xpPercent}%` }}
            />
          </div>

          {/* 4대 스탯 바 */}
          <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-slate-800/80">
            {Object.entries(STAT_META).map(([key, meta]) => {
              const Icon = meta.icon;
              const val = data.stats[key] || 10;
              const barPercent = Math.min(100, val);
              return (
                <div key={key} className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/60">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className={`flex items-center gap-1.5 font-semibold ${meta.text}`}>
                      <Icon className="w-3.5 h-3.5" />
                      {meta.label}
                    </span>
                    <span className="font-bold text-slate-200">{val}</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${meta.color} transition-all duration-500`}
                      style={{ width: `${barPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 주간 스트릭 잔디 트래커 */}
        <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold text-slate-300">최근 7일 올클리어 기록</span>
          </div>
          <div className="flex items-center gap-1.5">
            {data.weeklyHistory.map((done, idx) => (
              <div
                key={idx}
                className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold border ${
                  done
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : 'bg-slate-950 border-slate-800 text-slate-600'
                }`}
              >
                {done ? '✓' : '·'}
              </div>
            ))}
          </div>
        </section>

        {/* 일일 퀘스트 섹션 */}
        <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                일일 퀘스트
                <span className="text-xs font-semibold text-slate-400">
                  ({completedCount}/{data.quests.length})
                </span>
              </h3>
            </div>
            <button
              onClick={handleNewDay}
              className="flex items-center gap-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
              title="오늘의 퀘스트를 모두 완료했다면 스트릭이 1일 증가합니다"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
              새로운 하루 시작
            </button>
          </div>

          <div className="space-y-2.5">
            {data.quests.length === 0 && (
              <p className="text-center text-xs text-slate-500 py-6">
                등록된 퀘스트가 없습니다. 아래에서 나만의 퀘스트를 추가해 보세요!
              </p>
            )}
            {data.quests.map((quest) => {
              const meta = STAT_META[quest.stat] || STAT_META.STR;
              return (
                <div
                  key={quest.id}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition ${
                    quest.completed
                      ? 'bg-slate-950/40 border-slate-800/50 opacity-60'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <button
                    onClick={() => toggleQuest(quest.id)}
                    className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                  >
                    {quest.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-600 shrink-0" />
                    )}
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          quest.completed ? 'line-through text-slate-500' : 'text-slate-100'
                        }`}
                      >
                        {quest.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[11px] font-bold ${meta.text}`}>{quest.stat} +2</span>
                        <span className="text-[11px] font-semibold text-indigo-400">
                          +{quest.xp} XP
                        </span>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => deleteQuest(quest.id)}
                    className="p-1.5 text-slate-600 hover:text-rose-400 transition cursor-pointer"
                    aria-label="퀘스트 삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* 퀘스트 추가 폼 */}
          <form onSubmit={handleAddQuest} className="pt-3 border-t border-slate-800/80 space-y-2.5">
            <input
              type="text"
              value={newQuestTitle}
              onChange={(e) => setNewQuestTitle(e.target.value)}
              placeholder="새로운 일일 퀘스트 입력 (예: 영단어 30개 암기)"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <div className="flex items-center gap-2">
              <select
                value={newQuestStat}
                onChange={(e) => setNewQuestStat(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none"
              >
                <option value="STR">체력 (STR)</option>
                <option value="INT">지성 (INT)</option>
                <option value="WIL">절제 (WIL)</option>
                <option value="VIT">활력 (VIT)</option>
              </select>
              <select
                value={newQuestXp}
                onChange={(e) => setNewQuestXp(Number(e.target.value))}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none"
              >
                <option value={20}>쉬움 (+20 XP)</option>
                <option value={30}>보통 (+30 XP)</option>
                <option value={50}>어려움 (+50 XP)</option>
              </select>
              <button
                type="submit"
                className="ml-auto flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                추가
              </button>
            </div>
          </form>
        </section>

        {/* 집중 뽀모도로 타이머 */}
        <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-violet-400">집중 퀘스트 · 완료 시 +50 XP</span>
            <div className="text-3xl font-black tracking-wider text-white mt-1 font-mono">
              {minutes}:{seconds}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsRunning((prev) => !prev)}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                isRunning
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-violet-600 hover:bg-violet-500 text-white'
              }`}
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? '일시정지' : '집중 시작'}
            </button>
            <button
              onClick={() => {
                setIsRunning(false);
                setSecondsLeft(POMODORO_SECONDS);
              }}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition cursor-pointer"
              aria-label="타이머 초기화"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>

      {/* 레벨업 축하 모달 */}
      {levelUpModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-indigo-500/50 rounded-3xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center mx-auto">
              <Trophy className="w-8 h-8 text-amber-400" />
            </div>
            <div>
              <p className="text-xs font-bold text-indigo-400 flex items-center justify-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> LEVEL UP!
              </p>
              <h3 className="text-2xl font-black text-white mt-1">LV. {levelUpModal} 달성!</h3>
              <p className="text-xs text-slate-400 mt-1">
                현재 칭호: <span className="text-slate-200 font-semibold">{getTitleByLevel(levelUpModal)}</span>
              </p>
            </div>
            <button
              onClick={() => setLevelUpModal(null)}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl transition cursor-pointer"
            >
              계속 성장하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}