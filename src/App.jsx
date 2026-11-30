import React, { useState, useEffect, useMemo } from 'react';
import {
  Home,
  Swords,
  BarChart3,
  Trophy,
  User,
  Flame,
  Zap,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Edit3,
  Sparkles,
  Calendar as CalendarIcon,
  Award,
  ShoppingBag,
  Download,
  Upload,
  RotateCcw,
  AlertTriangle,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Coins,
  Check,
  X,
  Star,
  BookOpen,
  Dumbbell,
  Wallet,
  MessageCircle,
  Brain,
  Rocket,
  Briefcase,
  HeartPulse,
  Settings,
} from 'lucide-react';

const STORAGE_KEY = 'real_life_rpg_data_v1';

// 서울 시간(KST) 기준 YYYY-MM-DD 반환
function getKstDateString(dateObj = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(dateObj);
}

function getKstKoreanDisplay(dateStr) {
  const [y, m, d] = dateStr.split('-');
  return `${y}년 ${Number(m)}월 ${Number(d)}일 (서울 KST)`;
}

const STAT_CONFIG = {
  STR: { label: '신체능력', emoji: '💪', color: '#f43f5e', bg: 'bg-rose-500/15', text: 'text-rose-400', border: 'border-rose-500/30', icon: Dumbbell },
  INT: { label: '지능', emoji: '🧠', color: '#38bdf8', bg: 'bg-sky-500/15', text: 'text-sky-400', border: 'border-sky-500/30', icon: BookOpen },
  FIN: { label: '재정능력', emoji: '💰', color: '#fbbf24', bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/30', icon: Wallet },
  SOC: { label: '사회성', emoji: '🗣️', color: '#fb923c', bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/30', icon: MessageCircle },
  MND: { label: '정신력', emoji: '🧘', color: '#a78bfa', bg: 'bg-violet-500/15', text: 'text-violet-400', border: 'border-violet-500/30', icon: Brain },
  EXE: { label: '실행력', emoji: '⚡', color: '#facc15', bg: 'bg-yellow-500/15', text: 'text-yellow-400', border: 'border-yellow-500/30', icon: Rocket },
  BIZ: { label: '사업능력', emoji: '📈', color: '#34d399', bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30', icon: Briefcase },
  APP: { label: '외모관리', emoji: '✨', color: '#f472b6', bg: 'bg-pink-500/15', text: 'text-pink-400', border: 'border-pink-500/30', icon: Sparkles },
  LIFE: { label: '생활능력', emoji: '🏠', color: '#2dd4bf', bg: 'bg-teal-500/15', text: 'text-teal-400', border: 'border-teal-500/30', icon: HeartPulse },
};

const STAT_KEYS = ['STR', 'INT', 'FIN', 'SOC', 'MND', 'EXE', 'BIZ', 'APP', 'LIFE'];

const CATEGORY_PRESETS = {
  STR: ['웨이트 트레이닝', '유산소 운동', '8,000보 걷기', '스트레칭', '운동 기록', '체중 관리', '체성분 기록'],
  INT: ['책 읽기', '공부', '임용 공부', '영어 공부', '강의 수강', '배운 내용 요약', '논문 읽기'],
  FIN: ['지출 기록', '저축', '금융 공부', '투자 공부', '불필요한 소비 방지', '자산 현황 기록'],
  SOC: ['친구 만나기', '새로운 사람과 대화', '연락하기', '가족과 시간 보내기', '네트워킹', '발표 및 대화 연습'],
  MND: ['명상', '일기', '수면', '스트레스 관리', '휴대폰 사용 줄이기', '혼자 산책하기'],
  EXE: ['미루던 일 처리', '계획 실행', '집중 타이머', '아침 기상', '정리', '일 시작하기'],
  BIZ: ['사업 아이디어 정리', '시장 조사', '판매 분석', '사업 공부', '수익 모델 분석', '실제 사업 행동'],
  APP: ['피부관리', '헤어관리', '옷 준비', '운동', '식단', '개인 위생'],
  LIFE: ['요리', '청소', '빨래', '일정 정리', '행정 처리', '운전', '생활 관리'],
};

const DIFFICULTY_META = {
  EASY: { label: 'EASY', color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30', defaultExp: 10 },
  NORMAL: { label: 'NORMAL', color: 'text-sky-400 bg-sky-500/15 border-sky-500/30', defaultExp: 20 },
  HARD: { label: 'HARD', color: 'text-violet-400 bg-violet-500/15 border-violet-500/30', defaultExp: 40 },
  EPIC: { label: 'EPIC', color: 'text-amber-400 bg-amber-500/15 border-amber-500/30', defaultExp: 75 },
  LEGENDARY: { label: 'LEGENDARY', color: 'text-rose-400 bg-rose-500/15 border-rose-500/30', defaultExp: 150 },
};

const ACHIEVEMENTS_LIST = [
  { id: 'ach_workout_1', icon: '🏋️', title: '운동 첫 완료', desc: '신체능력(STR) 퀘스트를 1회 이상 완료', exp: 30, badgeTitle: '움직임의 시작' },
  { id: 'ach_study_10', icon: '📚', title: '공부 10시간 돌파', desc: '누적 공부 시간 10시간 달성', exp: 50, badgeTitle: '지식 탐구자' },
  { id: 'ach_study_100', icon: '📚', title: '공부 100시간 달성', desc: '누적 공부 시간 100시간 달성', exp: 200, badgeTitle: '몰입의 대가' },
  { id: 'ach_streak_7', icon: '🔥', title: '7일 연속 출석', desc: '7일 연속으로 행동 퀘스트 완료', exp: 70, badgeTitle: '불꽃 루티너' },
  { id: 'ach_streak_30', icon: '🔥', title: '30일 연속 출석', desc: '30일 연속으로 행동 퀘스트 완료', exp: 300, badgeTitle: '습관의 지배자' },
  { id: 'ach_save_1m', icon: '💰', title: '첫 100만원 저축', desc: '누적 저축액 100만원 돌파', exp: 100, badgeTitle: '시드머니 개척자' },
  { id: 'ach_asset_10m', icon: '💰', title: '자산 1,000만원 달성', desc: '총 기록 자산 1,000만원 달성', exp: 300, badgeTitle: '자본가의 싹' },
  { id: 'ach_exe_10', icon: '⚡', title: '미루던 일 10개 해결', desc: '실행력(EXE) 퀘스트 10회 완료', exp: 80, badgeTitle: '즉시 실행가' },
  { id: 'ach_lvl_up', icon: '🏆', title: '첫 레벨업 달성', desc: '초기 레벨 22에서 23 이상으로 성장', exp: 50, badgeTitle: '한계를 넘은 자' },
  { id: 'ach_lvl_30', icon: '🏆', title: 'Lv.30 달성', desc: '플레이어 레벨 30 도달', exp: 250, badgeTitle: '현실의 각성자' },
  { id: 'ach_all_20', icon: '🏆', title: '모든 능력치 20 이상', desc: '9대 능력치 모두 또래 평균(20) 이상 달성', exp: 150, badgeTitle: '완성형 올라운더' },
  { id: 'ach_exe_30', icon: '🏆', title: 'EXE 30 달성', desc: '실행력(EXE) 능력치 30 돌파', exp: 120, badgeTitle: '강철 추진력' },
];

function createInitialState(todayStr) {
  return {
    version: 1,
    lastActiveDate: todayStr,
    player: {
      name: 'Player',
      level: 22,
      exp: 0, // 현재 레벨 내 경험치 (0~99)
      totalExp: 2100,
      coins: 150,
      title: '잠재력 높은 미완성 캐릭터',
      unlockedTitles: ['잠재력 높은 미완성 캐릭터'],
      streak: 1,
      longestStreak: 1,
      isComebackAvailable: false,
      stats: {
        STR: 27,
        INT: 22,
        FIN: 18,
        SOC: 29,
        MND: 17,
        EXE: 15,
        BIZ: 26,
        APP: 24,
        LIFE: 16,
      },
      statPoints: {
        STR: 0,
        INT: 0,
        FIN: 0,
        SOC: 0,
        MND: 0,
        EXE: 0,
        BIZ: 0,
        APP: 0,
        LIFE: 0,
      },
      totalStudyHours: 0,
      totalWorkoutCount: 0,
      totalExeCount: 0,
      totalSavings: 0,
    },
    quests: [
      // 초기 실제 퀘스트 (명세 12번)
      {
        id: 'init_1',
        type: 'DAILY',
        emoji: '📑',
        title: '논문 과제 PPT 작성',
        description: 'PPT 초안 작성 및 완성',
        exp: 40,
        stats: ['INT', 'EXE'],
        statPointsReward: 35,
        difficulty: 'HARD',
        repeatable: false,
        completedDates: [],
      },
      {
        id: 'init_2',
        type: 'DAILY',
        emoji: '🏋️',
        title: '웨이트 트레이닝',
        description: '웨이트 운동 수행 (30분 이상)',
        exp: 30,
        stats: ['STR'],
        statPointsReward: 30,
        difficulty: 'NORMAL',
        repeatable: true,
        completedDates: [],
      },
      {
        id: 'init_3',
        type: 'DAILY',
        emoji: '📖',
        title: '독서',
        description: '20페이지 또는 20분 독서하기',
        exp: 15,
        stats: ['INT'],
        statPointsReward: 20,
        difficulty: 'NORMAL',
        repeatable: true,
        completedDates: [],
      },
      {
        id: 'init_4',
        type: 'DAILY',
        emoji: '🛏️',
        title: '수면 관리',
        description: '취침 전 휴대폰 없이 30분 보내고 적정 수면 확보',
        exp: 15,
        stats: ['MND'],
        statPointsReward: 20,
        difficulty: 'NORMAL',
        repeatable: true,
        completedDates: [],
      },
      // 기본 일일 퀘스트 (명세 6번)
      {
        id: 'daily_study',
        type: 'DAILY',
        emoji: '📚',
        title: '공부 25분 집중',
        description: '방해 요소 없이 핵심 공부 25분 완료',
        exp: 20,
        stats: ['INT'],
        statPointsReward: 25,
        difficulty: 'NORMAL',
        repeatable: true,
        completedDates: [],
      },
      {
        id: 'daily_exe',
        type: 'DAILY',
        emoji: '⚡',
        title: '미루고 있던 일 하나 처리',
        description: '가장 귀찮았던 작은 일 1개 즉시 끝내기',
        exp: 20,
        stats: ['EXE'],
        statPointsReward: 25,
        difficulty: 'NORMAL',
        repeatable: true,
        completedDates: [],
      },
      {
        id: 'daily_phone',
        type: 'DAILY',
        emoji: '📵',
        title: '휴대폰 사용 시간 줄이기',
        description: '무의미한 숏폼/SNS 스크롤 절제하기',
        exp: 15,
        stats: ['MND'],
        statPointsReward: 20,
        difficulty: 'EASY',
        repeatable: true,
        completedDates: [],
      },
      {
        id: 'daily_health',
        type: 'DAILY',
        emoji: '🥗',
        title: '건강 & 식사 관리',
        description: '물 충분한 섭취, 단백질 챙기기, 정돈된 식사',
        exp: 10,
        stats: ['LIFE'],
        statPointsReward: 15,
        difficulty: 'EASY',
        repeatable: true,
        completedDates: [],
      },
      // 오늘의 특별 퀘스트 (명세 9번)
      {
        id: 'special_1',
        type: 'SPECIAL',
        emoji: '🔥',
        title: '귀찮음을 이겨내라',
        description: '오늘 평소 미루던 핵심 행동 하나를 지금 바로 실행한다.',
        exp: 30,
        stats: ['EXE'],
        statPointsReward: 35,
        difficulty: 'HARD',
        repeatable: true,
        completedDates: [],
      },
      // 주간 퀘스트
      {
        id: 'weekly_fin',
        type: 'WEEKLY',
        emoji: '💰',
        title: '이번 주 지출 내역 결산 & 저축',
        description: '불필요한 소비를 점검하고 목표 저축액 이체하기',
        exp: 50,
        stats: ['FIN'],
        statPointsReward: 40,
        difficulty: 'HARD',
        repeatable: true,
        completedDates: [],
      },
      // 히든 퀘스트
      {
        id: 'hidden_1',
        type: 'HIDDEN',
        emoji: '🌌',
        title: '[히든] 새벽/아침의 고요한 몰입',
        description: '남들이 쉬는 시간에 나만의 목표를 1시간 이상 추진하기',
        exp: 60,
        stats: ['MND', 'EXE'],
        statPointsReward: 45,
        difficulty: 'EPIC',
        repeatable: false,
        completedDates: [],
      },
    ],
    bossQuest: {
      title: '일주일의 주인',
      rewardExp: 200,
      rewardTitle: '주간을 정복한 지배자',
      claimed: false,
      tasks: [
        { id: 'b1', label: '운동 3회 달성', current: 0, target: 3 },
        { id: 'b2', label: '공부 5회 달성', current: 0, target: 5 },
        { id: 'b3', label: '지출 기록 5일', current: 0, target: 5 },
        { id: 'b4', label: '방 정리 2회', current: 0, target: 2 },
        { id: 'b5', label: '평균 수면 7시간 확보 (일수)', current: 0, target: 5 },
      ],
    },
    dailyLogs: {
      [todayStr]: {
        date: todayStr,
        completedQuestIds: [],
        expEarned: 0,
        studyHours: 0,
        workoutDone: false,
        weight: 70.0,
        expense: 0,
        savings: 0,
        statGrowth: {},
        satisfaction: 8,
        condition: '좋음',
        memo: '',
        tomorrowGoal: '',
      },
    },
    growthLogs: [],
    unlockedAchievements: [],
    shopRewards: [
      { id: 'rew_1', title: '좋아하는 맛집 메뉴 먹기', cost: 100, emoji: '🍜', redeemedCount: 0 },
      { id: 'rew_2', title: '영화 1편 감상 또는 넷플릭스 정주행', cost: 80, emoji: '🎬', redeemedCount: 0 },
      { id: 'rew_3', title: '자유 게임 시간 2시간', cost: 70, emoji: '🎮', redeemedCount: 0 },
      { id: 'rew_4', title: '사고 싶던 옷/아이템 쇼핑', cost: 300, emoji: '👕', redeemedCount: 0 },
    ],
    settings: {
      animations: true,
      vibration: true,
      fontSize: 'normal', // small | normal | large
    },
  };
}

// 9대 능력치 SVG 레이더 차트 컴포넌트
function RadarChart({ stats }) {
  const size = 260;
  const center = size / 2;
  const maxRadius = 88;
  const levels = [20, 40, 60, 80, 100];

  const getPoint = (index, value) => {
    const angle = (Math.PI * 2 * index) / STAT_KEYS.length - Math.PI / 2;
    const r = (Math.min(100, Math.max(0, value)) / 100) * maxRadius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const dataPoints = STAT_KEYS.map((key, idx) => getPoint(idx, stats[key] || 0));
  const polygonPoints = dataPoints.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="flex flex-col items-center justify-center py-2">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        {/* 배경 다각형 그리드 */}
        {levels.map((lvl) => {
          const pts = STAT_KEYS.map((_, idx) => getPoint(idx, lvl))
            .map((p) => `${p.x},${p.y}`)
            .join(' ');
          const isAvg = lvl === 20;
          return (
            <polygon
              key={lvl}
              points={pts}
              fill="none"
              stroke={isAvg ? 'rgba(250, 204, 21, 0.35)' : 'rgba(148, 163, 184, 0.14)'}
              strokeDasharray={isAvg ? '3 3' : undefined}
              strokeWidth={isAvg ? '1.3' : '1'}
            />
          );
        })}

        {/* 축 선 */}
        {STAT_KEYS.map((_, idx) => {
          const outer = getPoint(idx, 100);
          return (
            <line
              key={idx}
              x1={center}
              y1={center}
              x2={outer.x}
              y2={outer.y}
              stroke="rgba(148, 163, 184, 0.15)"
              strokeWidth="1"
            />
          );
        })}

        {/* 플레이어 능력치 영역 */}
        <polygon
          points={polygonPoints}
          fill="rgba(139, 92, 246, 0.28)"
          stroke="#a78bfa"
          strokeWidth="2"
        />

        {/* 꼭짓점 & 라벨 */}
        {STAT_KEYS.map((key, idx) => {
          const pt = dataPoints[idx];
          const labelPt = getPoint(idx, 122);
          return (
            <g key={key}>
              <circle cx={pt.x} cy={pt.y} r="3.5" fill="#fbbf24" />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-slate-300 text-[10px] font-bold"
              >
                {key} {stats[key]}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="text-[11px] text-amber-400/80 mt-1">※ 점선 기준(20) = 또래 평균 수준</p>
    </div>
  );
}

export default function App() {
  const todayStr = useMemo(() => getKstDateString(), []);

  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState(todayStr);
      const parsed = JSON.parse(raw);
      return parsed;
    } catch {
      return createInitialState(todayStr);
    }
  });

  const [activeTab, setActiveTab] = useState('HOME'); // HOME | QUEST | GROWTH | ACHIEVEMENT | CHARACTER
  const [questFilter, setQuestFilter] = useState('TODAY'); // TODAY | WEEKLY | BOSS | HIDDEN | CUSTOM | CATEGORY
  const [selectedCategory, setSelectedCategory] = useState('STR');

  // 알림 / 애니메이션 모달 상태
  const [toast, setToast] = useState(null);
  const [levelUpInfo, setLevelUpInfo] = useState(null);
  const [dailyReportOpen, setDailyReportOpen] = useState(false);

  // 퀘스트 생성/수정 모달
  const [questModalOpen, setQuestModalOpen] = useState(false);
  const [editingQuest, setEditingQuest] = useState(null);
  const [qForm, setQForm] = useState({
    title: '',
    description: '',
    type: 'DAILY',
    stat: 'INT',
    difficulty: 'NORMAL',
    exp: 20,
    dueDate: '',
    repeatable: true,
    emoji: '⚔️',
  });

  // 캘린더 & 성장 그래프 상태
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const [y, m] = todayStr.split('-').map(Number);
    return { year: y, month: m };
  });
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [chartRange, setChartRange] = useState('7'); // 7 | 30 | 90 | ALL

  // 보상 상점 추가 입력
  const [newRewardTitle, setNewRewardTitle] = useState('');
  const [newRewardCost, setNewRewardCost] = useState(100);

  // 초기화 2단계 확인
  const [resetStep, setResetStep] = useState(0);

  // 서울 시간 날짜 변경 감지 및 출석/복귀 처리
  useEffect(() => {
    setState((prev) => {
      const next = { ...prev };
      if (!next.dailyLogs[todayStr]) {
        const lastLog = next.dailyLogs[prev.lastActiveDate];
        next.dailyLogs = {
          ...next.dailyLogs,
          [todayStr]: {
            date: todayStr,
            completedQuestIds: [],
            expEarned: 0,
            studyHours: 0,
            workoutDone: false,
            weight: lastLog?.weight || 70.0,
            expense: 0,
            savings: 0,
            statGrowth: {},
            satisfaction: 8,
            condition: '보통',
            memo: '',
            tomorrowGoal: '',
          },
        };
      }

      if (prev.lastActiveDate !== todayStr) {
        const prevDateObj = new Date(`${prev.lastActiveDate}T00:00:00+09:00`);
        const currDateObj = new Date(`${todayStr}T00:00:00+09:00`);
        const diffDays = Math.round((currDateObj - prevDateObj) / (1000 * 60 * 60 * 24));
        const yesterdayHadAction = (prev.dailyLogs[prev.lastActiveDate]?.completedQuestIds?.length || 0) > 0;

        if (diffDays > 1 || (diffDays === 1 && !yesterdayHadAction)) {
          // 실패해도 EXP/능력치 차감 없음! 복귀 보너스만 활성화
          next.player = {
            ...next.player,
            streak: 0,
            isComebackAvailable: true,
          };
        }
        next.lastActiveDate = todayStr;
      }
      return next;
    });
  }, [todayStr]);

  // LocalStorage 자동 저장
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('저장 실패:', e);
    }
  }, [state]);

  const triggerFeedback = (message, subMessage = '') => {
    if (state.settings.vibration && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(40);
    }
    setToast({ message, subMessage, id: Date.now() });
    setTimeout(() => {
      setToast((curr) => (curr && Date.now() - curr.id >= 2400 ? null : curr));
    }, 2500);
  };

  // EXP & 능력치 성장 포인트 지급 통합 함수
  const grantProgress = (prevState, { exp = 0, stats = [], statPoints = 0, reason = '' }) => {
    const p = { ...prevState.player };
    const oldLevel = p.level;
    p.exp += exp;
    p.totalExp += exp;
    p.coins += Math.max(5, Math.round(exp / 2));

    while (p.exp >= 100) {
      p.exp -= 100;
      p.level += 1;
    }

    if (p.level > oldLevel) {
      const newTitle =
        p.level >= 30
          ? '현실을 지배하는 각성자'
          : p.level >= 25
          ? '흔들림 없는 실행가'
          : '성장 궤도에 오른 플레이어';
      if (!p.unlockedTitles.includes(newTitle)) {
        p.unlockedTitles = [...p.unlockedTitles, newTitle];
        p.title = newTitle;
      }
      setLevelUpInfo({ from: oldLevel, to: p.level, title: newTitle });
    }

    const updatedStats = { ...p.stats };
    const updatedPoints = { ...p.statPoints };
    const newGrowthLogs = [...prevState.growthLogs];
    const todayLog = { ...(prevState.dailyLogs[todayStr] || {}) };
    const todayStatGrowth = { ...(todayLog.statGrowth || {}) };

    stats.forEach((sKey) => {
      if (!STAT_CONFIG[sKey]) return;
      updatedPoints[sKey] = (updatedPoints[sKey] || 0) + statPoints;
      todayStatGrowth[sKey] = (todayStatGrowth[sKey] || 0) + statPoints;

      while (updatedPoints[sKey] >= 100 && updatedStats[sKey] < 100) {
        updatedPoints[sKey] -= 100;
        updatedStats[sKey] = Math.min(100, updatedStats[sKey] + 1);
        newGrowthLogs.unshift({
          id: `g_${Date.now()}_${sKey}`,
          date: todayStr,
          stat: sKey,
          newValue: updatedStats[sKey],
          reason,
        });
      }
    });

    p.stats = updatedStats;
    p.statPoints = updatedPoints;

    return {
      ...prevState,
      player: p,
      growthLogs: newGrowthLogs.slice(0, 100),
      dailyLogs: {
        ...prevState.dailyLogs,
        [todayStr]: {
          ...todayLog,
          date: todayStr,
          expEarned: (todayLog.expEarned || 0) + exp,
          statGrowth: todayStatGrowth,
        },
      },
    };
  };

  // 업적 자동 체크
  useEffect(() => {
    const p = state.player;
    const unlocked = new Set(state.unlockedAchievements);
    let newlyUnlocked = null;

    const checks = [
      { id: 'ach_workout_1', ok: p.totalWorkoutCount >= 1 },
      { id: 'ach_study_10', ok: p.totalStudyHours >= 10 },
      { id: 'ach_study_100', ok: p.totalStudyHours >= 100 },
      { id: 'ach_streak_7', ok: p.streak >= 7 || p.longestStreak >= 7 },
      { id: 'ach_streak_30', ok: p.streak >= 30 || p.longestStreak >= 30 },
      { id: 'ach_save_1m', ok: p.totalSavings >= 1000000 },
      { id: 'ach_asset_10m', ok: p.totalSavings >= 10000000 },
      { id: 'ach_exe_10', ok: p.totalExeCount >= 10 },
      { id: 'ach_lvl_up', ok: p.level >= 23 },
      { id: 'ach_lvl_30', ok: p.level >= 30 },
      { id: 'ach_all_20', ok: STAT_KEYS.every((k) => (p.stats[k] || 0) >= 20) },
      { id: 'ach_exe_30', ok: (p.stats.EXE || 0) >= 30 },
    ];

    checks.forEach((c) => {
      if (c.ok && !unlocked.has(c.id)) {
        unlocked.add(c.id);
        newlyUnlocked = ACHIEVEMENTS_LIST.find((a) => a.id === c.id);
      }
    });

    if (newlyUnlocked) {
      setState((prev) => {
        const withAch = {
          ...prev,
          unlockedAchievements: Array.from(unlocked),
          player: {
            ...prev.player,
            unlockedTitles: prev.player.unlockedTitles.includes(newlyUnlocked.badgeTitle)
              ? prev.player.unlockedTitles
              : [...prev.player.unlockedTitles, newlyUnlocked.badgeTitle],
          },
        };
        return grantProgress(withAch, {
          exp: newlyUnlocked.exp,
          reason: `업적 달성: ${newlyUnlocked.title}`,
        });
      });
      triggerFeedback(`🏆 업적 달성: ${newlyUnlocked.title}`, `+${newlyUnlocked.exp} EXP & 칭호 획득!`);
    }
  }, [state.player]);

  // 퀘스트 완료 처리 (중복 지급 방지 + 죄책감 방지)
  const handleCompleteQuest = (quest) => {
    const alreadyDoneToday = quest.completedDates.includes(todayStr);
    if (alreadyDoneToday) {
      triggerFeedback('이미 오늘 완료한 퀘스트입니다', '과거 완료 기록은 안전하게 보호됩니다.');
      return;
    }

    setState((prev) => {
      const todayLog = prev.dailyLogs[todayStr] || {
        date: todayStr,
        completedQuestIds: [],
        expEarned: 0,
        studyHours: 0,
        workoutDone: false,
        weight: 70.0,
        expense: 0,
        savings: 0,
        statGrowth: {},
      };

      const isFirstActionToday = (todayLog.completedQuestIds?.length || 0) === 0;
      const nextStreak = isFirstActionToday ? prev.player.streak + 1 : prev.player.streak;
      const nextLongest = Math.max(prev.player.longestStreak, nextStreak);

      const updatedQuests = prev.quests.map((q) =>
        q.id === quest.id ? { ...q, completedDates: [...q.completedDates, todayStr] } : q
      );

      let nextState = {
        ...prev,
        quests: updatedQuests,
        player: {
          ...prev.player,
          streak: nextStreak,
          longestStreak: nextLongest,
          totalWorkoutCount: quest.stats.includes('STR')
            ? prev.player.totalWorkoutCount + 1
            : prev.player.totalWorkoutCount,
          totalStudyHours: quest.stats.includes('INT')
            ? Number((prev.player.totalStudyHours + 0.5).toFixed(1))
            : prev.player.totalStudyHours,
          totalExeCount: quest.stats.includes('EXE')
            ? prev.player.totalExeCount + 1
            : prev.player.totalExeCount,
        },
        dailyLogs: {
          ...prev.dailyLogs,
          [todayStr]: {
            ...todayLog,
            completedQuestIds: [...(todayLog.completedQuestIds || []), quest.id],
            workoutDone: todayLog.workoutDone || quest.stats.includes('STR'),
            studyHours: quest.stats.includes('INT')
              ? Number(((todayLog.studyHours || 0) + 0.5).toFixed(1))
              : todayLog.studyHours || 0,
          },
        },
      };

      nextState = grantProgress(nextState, {
        exp: quest.exp,
        stats: quest.stats,
        statPoints: quest.statPointsReward || 25,
        reason: quest.title,
      });

      return nextState;
    });

    const statNames = quest.stats.map((s) => `${s} +${quest.statPointsReward || 25}pt`).join(', ');
    triggerFeedback(`QUEST COMPLETE! +${quest.exp} EXP`, statNames);
  };

  // 복귀 퀘스트 수령
  const handleClaimComeback = () => {
    if (!state.player.isComebackAvailable) return;
    setState((prev) => {
      const next = {
        ...prev,
        player: {
          ...prev.player,
          isComebackAvailable: false,
          streak: Math.max(1, prev.player.streak),
        },
      };
      return grantProgress(next, {
        exp: 20,
        stats: ['MND', 'EXE'],
        statPoints: 20,
        reason: '복귀 퀘스트 완료',
      });
    });
    triggerFeedback('🔥 복귀 보너스 +20 EXP!', '다시 시작한 행동 자체가 이미 승리입니다.');
  };

  // 보스 퀘스트 진행도 조절
  const updateBossTask = (taskId, delta) => {
    setState((prev) => {
      const updatedTasks = prev.bossQuest.tasks.map((t) =>
        t.id === taskId ? { ...t, current: Math.min(t.target, Math.max(0, t.current + delta)) } : t
      );
      return {
        ...prev,
        bossQuest: { ...prev.bossQuest, tasks: updatedTasks },
      };
    });
  };

  const claimBossReward = () => {
    const allDone = state.bossQuest.tasks.every((t) => t.current >= t.target);
    if (!allDone || state.bossQuest.claimed) return;

    setState((prev) => {
      const next = {
        ...prev,
        bossQuest: { ...prev.bossQuest, claimed: true },
        player: {
          ...prev.player,
          unlockedTitles: prev.player.unlockedTitles.includes(prev.bossQuest.rewardTitle)
            ? prev.player.unlockedTitles
            : [...prev.player.unlockedTitles, prev.bossQuest.rewardTitle],
          title: prev.bossQuest.rewardTitle,
        },
      };
      return grantProgress(next, {
        exp: prev.bossQuest.rewardExp,
        stats: ['EXE', 'MND'],
        statPoints: 50,
        reason: `주간 보스 격파: ${prev.bossQuest.title}`,
      });
    });
    triggerFeedback(`👑 WEEKLY BOSS 격파! +${state.bossQuest.rewardExp} EXP`, `칭호「${state.bossQuest.rewardTitle}」획득!`);
  };

  // 퀘스트 추가/수정 저장
  const openCreateQuestModal = (presetTitle = '', presetStat = 'INT') => {
    setEditingQuest(null);
    setQForm({
      title: presetTitle,
      description: '',
      type: 'CUSTOM',
      stat: presetStat,
      difficulty: 'NORMAL',
      exp: 20,
      dueDate: '',
      repeatable: true,
      emoji: STAT_CONFIG[presetStat]?.emoji || '⚔️',
    });
    setQuestModalOpen(true);
  };

  const openEditQuestModal = (q) => {
    setEditingQuest(q);
    setQForm({
      title: q.title,
      description: q.description || '',
      type: q.type,
      stat: q.stats[0] || 'INT',
      difficulty: q.difficulty || 'NORMAL',
      exp: q.exp,
      dueDate: q.dueDate || '',
      repeatable: q.repeatable ?? true,
      emoji: q.emoji || '⚔️',
    });
    setQuestModalOpen(true);
  };

  const saveQuestForm = (e) => {
    e.preventDefault();
    if (!qForm.title.trim()) return;

    const pointsMap = { EASY: 15, NORMAL: 25, HARD: 35, EPIC: 50, LEGENDARY: 80 };
    if (editingQuest) {
      setState((prev) => ({
        ...prev,
        quests: prev.quests.map((q) =>
          q.id === editingQuest.id
            ? {
                ...q,
                title: qForm.title.trim(),
                description: qForm.description.trim(),
                type: qForm.type,
                stats: [qForm.stat],
                difficulty: qForm.difficulty,
                exp: Number(qForm.exp),
                statPointsReward: pointsMap[qForm.difficulty] || 25,
                dueDate: qForm.dueDate,
                repeatable: qForm.repeatable,
                emoji: STAT_CONFIG[qForm.stat]?.emoji || '⚔️',
              }
            : q
        ),
      }));
      triggerFeedback('퀘스트가 수정되었습니다');
    } else {
      const newQ = {
        id: `q_${Date.now()}`,
        type: qForm.type,
        emoji: STAT_CONFIG[qForm.stat]?.emoji || '⚔️',
        title: qForm.title.trim(),
        description: qForm.description.trim() || `${STAT_CONFIG[qForm.stat]?.label} 성장을 위한 실행 퀘스트`,
        exp: Number(qForm.exp),
        stats: [qForm.stat],
        statPointsReward: pointsMap[qForm.difficulty] || 25,
        difficulty: qForm.difficulty,
        dueDate: qForm.dueDate,
        repeatable: qForm.repeatable,
        completedDates: [],
      };
      setState((prev) => ({
        ...prev,
        quests: [newQ, ...prev.quests],
      }));
      triggerFeedback('새로운 퀘스트가 등록되었습니다!');
    }
    setQuestModalOpen(false);
  };

  const deleteQuest = (questId) => {
    setState((prev) => ({
      ...prev,
      quests: prev.quests.filter((q) => q.id !== questId),
    }));
    triggerFeedback('퀘스트가 삭제되었습니다');
  };

  // 일일 기록 업데이트
  const updateDailyLogField = (dateKey, field, value) => {
    setState((prev) => {
      const existing = prev.dailyLogs[dateKey] || {
        date: dateKey,
        completedQuestIds: [],
        expEarned: 0,
        studyHours: 0,
        workoutDone: false,
        weight: 70.0,
        expense: 0,
        savings: 0,
        statGrowth: {},
        satisfaction: 8,
        condition: '보통',
        memo: '',
        tomorrowGoal: '',
      };

      const nextSavingsDiff = field === 'savings' ? Number(value) - Number(existing.savings || 0) : 0;

      return {
        ...prev,
        player: {
          ...prev.player,
          totalSavings: Math.max(0, prev.player.totalSavings + nextSavingsDiff),
        },
        dailyLogs: {
          ...prev.dailyLogs,
          [dateKey]: {
            ...existing,
            [field]: value,
          },
        },
      };
    });
  };

  // 보상 상점 구매
  const redeemShopReward = (reward) => {
    if (state.player.coins < reward.cost) {
      triggerFeedback('코인이 부족합니다', '퀘스트를 완료해 코인을 모아보세요!');
      return;
    }
    setState((prev) => ({
      ...prev,
      player: {
        ...prev.player,
        coins: prev.player.coins - reward.cost,
      },
      shopRewards: prev.shopRewards.map((r) =>
        r.id === reward.id ? { ...r, redeemedCount: r.redeemedCount + 1 } : r
      ),
    }));
    triggerFeedback(`🎁 보상 교환 완료: ${reward.title}`, '스스로에게 당당히 보상을 선물하세요!');
  };

  const addShopReward = (e) => {
    e.preventDefault();
    if (!newRewardTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      shopRewards: [
        ...prev.shopRewards,
        {
          id: `rew_${Date.now()}`,
          title: newRewardTitle.trim(),
          cost: Math.max(10, Number(newRewardCost)),
          emoji: '🎁',
          redeemedCount: 0,
        },
      ],
    }));
    setNewRewardTitle('');
    triggerFeedback('새로운 현실 보상이 상점에 등록되었습니다');
  };

  // JSON 백업 및 복원
  const exportJsonBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `real-life-rpg-backup-${todayStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    triggerFeedback('JSON 백업 파일이 다운로드되었습니다');
  };

  const importJsonBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result);
        if (!parsed.player || !parsed.quests) {
          throw new Error('올바르지 않은 백업 파일 형식');
        }
        setState(parsed);
        triggerFeedback('데이터 복원이 완료되었습니다!');
      } catch {
        triggerFeedback('복원 실패: 올바른 JSON 백업 파일이 아닙니다');
      }
    };
    reader.readAsText(file);
  };

  // 계산 파생 데이터
  const todayQuests = state.quests.filter((q) => q.type === 'DAILY' || q.type === 'SPECIAL' || q.type === 'CUSTOM');
  const todayCompletedCount = todayQuests.filter((q) => q.completedDates.includes(todayStr)).length;
  const todayProgressPct = todayQuests.length > 0 ? Math.round((todayCompletedCount / todayQuests.length) * 100) : 0;
  const todayLog = state.dailyLogs[todayStr] || { expEarned: 0, statGrowth: {} };

  // 이번 달 성장량
  const currentMonthPrefix = todayStr.slice(0, 7);
  const monthlyExpTotal = Object.values(state.dailyLogs)
    .filter((log) => log.date?.startsWith(currentMonthPrefix))
    .reduce((sum, log) => sum + (log.expEarned || 0), 0);

  // 보스 HP 계산
  const bossTotalTarget = state.bossQuest.tasks.reduce((s, t) => s + t.target, 0);
  const bossTotalCurrent = state.bossQuest.tasks.reduce((s, t) => s + t.current, 0);
  const bossHpPct = bossTotalTarget > 0 ? Math.max(0, Math.round(((bossTotalTarget - bossTotalCurrent) / bossTotalTarget) * 100)) : 100;

  // 가장 많이 성장한 오늘의 능력치
  const topTodayStat = useMemo(() => {
    const entries = Object.entries(todayLog.statGrowth || {});
    if (entries.length === 0) return '없음';
    entries.sort((a, b) => b[1] - a[1]);
    return `${entries[0][0]} (+${entries[0][1]}pt)`;
  }, [todayLog.statGrowth]);

  const fontSizeClass =
    state.settings.fontSize === 'small'
      ? 'text-[13px]'
      : state.settings.fontSize === 'large'
      ? 'text-[17px]'
      : 'text-[15px]';

  // 캘린더 날짜 배열 생성
  const calendarDays = useMemo(() => {
    const firstDay = new Date(calendarMonth.year, calendarMonth.month - 1, 1).getDay();
    const daysInMonth = new Date(calendarMonth.year, calendarMonth.month, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const mStr = String(calendarMonth.month).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      cells.push(`${calendarMonth.year}-${mStr}-${dStr}`);
    }
    return cells;
  }, [calendarMonth]);

  // 성장 그래프용 필터된 로그
  const filteredLogs = useMemo(() => {
    const sorted = Object.values(state.dailyLogs).sort((a, b) => a.date.localeCompare(b.date));
    if (chartRange === 'ALL') return sorted;
    return sorted.slice(-Number(chartRange));
  }, [state.dailyLogs, chartRange]);

  return (
    <div className={`min-h-screen bg-[#060913] text-slate-100 pb-24 ${fontSizeClass} select-none`}>
      {/* 상단 고정 HUD 헤더 */}
      <header className="sticky top-0 z-30 bg-[#080d1e]/95 backdrop-blur-md border-b border-indigo-500/20 px-4 py-3">
        <div className="max-w-xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span className="font-black tracking-wider text-sm bg-gradient-to-r from-indigo-400 via-purple-300 to-amber-300 bg-clip-text text-transparent">
                  REAL LIFE RPG
                </span>
              </div>
              <p className="text-[11px] text-slate-400">{getKstKoreanDisplay(todayStr)}</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-full">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-xs font-bold text-amber-300">{state.player.coins}</span>
              </div>
              <div className="flex items-center gap-1 bg-orange-500/10 border border-orange-500/30 px-2.5 py-1 rounded-full">
                <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
                <span className="text-xs font-bold text-orange-300">{state.player.streak}일</span>
              </div>
            </div>
          </div>

          {/* 레벨 & 경험치 바 */}
          <div className="mt-2.5">
            <div className="flex items-center justify-between text-xs mb-1">
              <div className="flex items-center gap-2">
                <span className="font-black text-amber-400">LV.{state.player.level}</span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold truncate max-w-[190px]">
                  「{state.player.title}」
                </span>
              </div>
              <span className="text-[11px] font-bold text-slate-300">
                {state.player.exp} / 100 EXP
              </span>
            </div>
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div
                className={`h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 ${
                  state.settings.animations ? 'transition-all duration-500' : ''
                }`}
                style={{ width: `${state.player.exp}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 컨테이너 */}
      <main className="max-w-xl mx-auto px-4 pt-4 space-y-4">
        {/* ================= 1. 홈 탭 ================= */}
        {activeTab === 'HOME' && (
          <>
            {/* 복귀 보너스 배너 (연속 출석 끊겼을 때 죄책감 대신 보상 제공) */}
            {state.player.isComebackAvailable && (
              <div className="bg-gradient-to-r from-indigo-900/60 to-purple-900/60 border border-amber-400/40 rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold text-amber-300">✨ 복귀 퀘스트 활성화</span>
                  <p className="text-xs text-slate-200 mt-0.5">
                    어제 쉬었어도 괜찮습니다. 다시 행동을 시작하면 보너스를 드립니다!
                  </p>
                </div>
                <button
                  onClick={handleClaimComeback}
                  className="shrink-0 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-3.5 py-2.5 rounded-xl cursor-pointer"
                >
                  +20 EXP 받기
                </button>
              </div>
            )}

            {/* 캐릭터 상태 카드 */}
            <section className="bg-[#0d1326] border border-indigo-500/25 rounded-2xl p-4 shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-[11px] text-indigo-300 font-semibold">PLAYER STATUS</p>
                  <h2 className="text-lg font-black text-white">
                    {state.player.name} · <span className="text-amber-400">Lv.{state.player.level}</span>
                  </h2>
                </div>
                <button
                  onClick={() => setDailyReportOpen(true)}
                  className="text-xs font-bold bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 px-3 py-1.5 rounded-xl cursor-pointer"
                >
                  📋 일일 리포트
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-[#080c1a] border border-slate-800/80 rounded-xl p-2.5">
                  <p className="text-[11px] text-slate-400">총 누적 EXP</p>
                  <p className="text-sm font-black text-indigo-300 mt-0.5">
                    {state.player.totalExp.toLocaleString()}
                  </p>
                </div>
                <div className="bg-[#080c1a] border border-slate-800/80 rounded-xl p-2.5">
                  <p className="text-[11px] text-slate-400">연속 출석</p>
                  <p className="text-sm font-black text-orange-400 mt-0.5">{state.player.streak}일째</p>
                </div>
                <div className="bg-[#080c1a] border border-slate-800/80 rounded-xl p-2.5">
                  <p className="text-[11px] text-slate-400">이번 달 성장</p>
                  <p className="text-sm font-black text-emerald-400 mt-0.5">+{monthlyExpTotal} EXP</p>
                </div>
              </div>
            </section>

            {/* 9대 능력치 레이더 차트 & 카드 영역 */}
            <section className="bg-[#0d1326] border border-indigo-500/25 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  9대 핵심 능력치 밸런스
                </h3>
                <span className="text-[11px] text-slate-400">성장 포인트 100pt = +1</span>
              </div>

              <RadarChart stats={state.player.stats} />

              <div className="grid grid-cols-3 gap-2">
                {STAT_KEYS.map((key) => {
                  const cfg = STAT_CONFIG[key];
                  const val = state.player.stats[key] || 0;
                  const pt = state.player.statPoints[key] || 0;
                  return (
                    <div
                      key={key}
                      className={`bg-[#080c1a] border ${cfg.border} rounded-xl p-2.5 flex flex-col justify-between`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-black ${cfg.text}`}>{key}</span>
                        <span className="text-base font-black text-white">{val}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        {cfg.emoji} {cfg.label}
                      </p>
                      <div className="mt-2">
                        <div className="flex justify-between text-[9px] text-slate-400 mb-0.5">
                          <span>성장pt</span>
                          <span>{pt}/100</span>
                        </div>
                        <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full"
                            style={{ width: `${pt}%`, backgroundColor: cfg.color }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 오늘의 핵심 퀘스트 요약 바로가기 */}
            <section className="bg-[#0d1326] border border-indigo-500/25 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-white">TODAY’S QUEST 요약</h3>
                  <p className="text-[11px] text-slate-400">
                    완료 {todayCompletedCount}/{todayQuests.length} ({todayProgressPct}%) · 오늘 +{todayLog.expEarned || 0} EXP
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('QUEST')}
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                >
                  전체 보기 →
                </button>
              </div>

              <div className="space-y-2">
                {todayQuests.slice(0, 4).map((q) => {
                  const done = q.completedDates.includes(todayStr);
                  return (
                    <button
                      key={q.id}
                      onClick={() => handleCompleteQuest(q)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition cursor-pointer ${
                        done
                          ? 'bg-slate-950/50 border-slate-800/60 opacity-60'
                          : 'bg-[#080c1a] border-slate-800 hover:border-indigo-500/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {done ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-500 shrink-0" />
                        )}
                        <div>
                          <p className={`text-xs font-bold ${done ? 'line-through text-slate-500' : 'text-slate-100'}`}>
                            {q.emoji} {q.title}
                          </p>
                          <p className="text-[10px] text-slate-400">{q.stats.join(', ')} 성장</p>
                        </div>
                      </div>
                      <span className="text-xs font-black text-amber-400">+{q.exp} EXP</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* ================= 2. 퀘스트 탭 ================= */}
        {activeTab === 'QUEST' && (
          <>
            {/* 상단 TODAY'S QUEST 현황판 */}
            <section className="bg-gradient-to-br from-[#101836] to-[#0b1024] border border-indigo-500/30 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-[10px] font-black tracking-widest text-amber-400">TODAY’S QUEST</span>
                  <h2 className="text-lg font-black text-white">오늘의 현실 퀘스트</h2>
                </div>
                <button
                  onClick={() => openCreateQuestModal()}
                  className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  퀘스트 생성
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center mt-3">
                <div className="bg-black/30 rounded-xl p-2">
                  <p className="text-[10px] text-slate-400">오늘 완료</p>
                  <p className="text-sm font-black text-emerald-400">
                    {todayCompletedCount} / {todayQuests.length}
                  </p>
                </div>
                <div className="bg-black/30 rounded-xl p-2">
                  <p className="text-[10px] text-slate-400">오늘 획득 EXP</p>
                  <p className="text-sm font-black text-amber-400">+{todayLog.expEarned || 0} EXP</p>
                </div>
                <div className="bg-black/30 rounded-xl p-2">
                  <p className="text-[10px] text-slate-400">진행률</p>
                  <p className="text-sm font-black text-indigo-300">{todayProgressPct}%</p>
                </div>
              </div>

              {/* 과도한 퀘스트 경고 배너 (중요 설계 원칙 22번) */}
              {todayQuests.length >= 12 && (
                <div className="mt-3 flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 rounded-xl p-2.5 text-[11px] text-amber-200">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>퀘스트가 {todayQuests.length}개로 많습니다. 번아웃 방지를 위해 핵심 목표 위주로 조절해 보세요!</span>
                </div>
              )}
            </section>

            {/* 퀘스트 유형 필터 탭 */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {[
                { id: 'TODAY', label: '일일/특별' },
                { id: 'BOSS', label: '주간 보스' },
                { id: 'WEEKLY', label: '주간' },
                { id: 'HIDDEN', label: '히든' },
                { id: 'CATEGORY', label: '능력치별 추천' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setQuestFilter(tab.id)}
                  className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    questFilter === tab.id
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-[#0d1326] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* 주간 보스 퀘스트 뷰 */}
            {questFilter === 'BOSS' && (
              <section className="bg-[#0d1326] border border-rose-500/40 rounded-2xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-black text-rose-400 tracking-wider">WEEKLY BOSS</span>
                    <h3 className="text-base font-black text-white">👹 「{state.bossQuest.title}」</h3>
                  </div>
                  <span className="text-xs font-black text-amber-400">보상 +{state.bossQuest.rewardExp} EXP</span>
                </div>

                {/* 보스 체력(HP) 게이지 */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-bold text-rose-300">BOSS HP</span>
                    <span className="font-mono font-bold text-rose-400">{bossHpPct}% 남음</span>
                  </div>
                  <div className="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden border border-rose-500/30">
                    <div
                      className="h-full bg-gradient-to-r from-rose-600 to-orange-500 transition-all duration-500"
                      style={{ width: `${bossHpPct}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  {state.bossQuest.tasks.map((task) => {
                    const done = task.current >= task.target;
                    return (
                      <div
                        key={task.id}
                        className="flex items-center justify-between bg-[#080c1a] border border-slate-800 rounded-xl p-3"
                      >
                        <div>
                          <p className={`text-xs font-bold ${done ? 'text-emerald-400 line-through' : 'text-slate-200'}`}>
                            {task.label}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            달성도: {task.current} / {task.target}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => updateBossTask(task.id, -1)}
                            className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300 font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <button
                            onClick={() => updateBossTask(task.id, 1)}
                            className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={claimBossReward}
                  disabled={bossHpPct > 0 || state.bossQuest.claimed}
                  className={`w-full py-3 rounded-xl font-black text-xs transition ${
                    state.bossQuest.claimed
                      ? 'bg-slate-800 text-slate-500'
                      : bossHpPct === 0
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 cursor-pointer'
                      : 'bg-slate-900 text-slate-500 border border-slate-800'
                  }`}
                >
                  {state.bossQuest.claimed
                    ? '보스 토벌 보상 수령 완료'
                    : bossHpPct === 0
                    ? `👑 보스 토벌 완료! +${state.bossQuest.rewardExp} EXP & 칭호 받기`
                    : '모든 목표를 달성해 보스 HP를 0%로 만드세요'}
                </button>
              </section>
            )}

            {/* 능력치별 추천 카테고리 뷰 (명세 11번) */}
            {questFilter === 'CATEGORY' && (
              <section className="bg-[#0d1326] border border-indigo-500/25 rounded-2xl p-4 space-y-3">
                <h3 className="text-sm font-black text-white">능력치별 퀘스트 탐색 & 즉시 추가</h3>
                <div className="grid grid-cols-3 gap-1.5">
                  {STAT_KEYS.map((key) => {
                    const cfg = STAT_CONFIG[key];
                    return (
                      <button
                        key={key}
                        onClick={() => setSelectedCategory(key)}
                        className={`p-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          selectedCategory === key
                            ? `${cfg.bg} ${cfg.border} ${cfg.text}`
                            : 'bg-[#080c1a] border-slate-800 text-slate-400'
                        }`}
                      >
                        {cfg.emoji} {key}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2 pt-2">
                  {CATEGORY_PRESETS[selectedCategory].map((preset) => (
                    <div
                      key={preset}
                      className="flex items-center justify-between bg-[#080c1a] border border-slate-800 rounded-xl p-3"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-100">{preset}</p>
                        <p className="text-[10px] text-slate-400">
                          {STAT_CONFIG[selectedCategory].label}({selectedCategory}) 성장 퀘스트
                        </p>
                      </div>
                      <button
                        onClick={() => openCreateQuestModal(preset, selectedCategory)}
                        className="flex items-center gap-1 bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg border border-indigo-500/30 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        추가
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 일반 퀘스트 리스트 (일일/특별/주간/히든/커스텀) */}
            {questFilter !== 'BOSS' && questFilter !== 'CATEGORY' && (
              <div className="space-y-2.5">
                {state.quests
                  .filter((q) => {
                    if (questFilter === 'TODAY') return q.type === 'DAILY' || q.type === 'SPECIAL' || q.type === 'CUSTOM';
                    return q.type === questFilter;
                  })
                  .map((q) => {
                    const done = q.completedDates.includes(todayStr);
                    const diff = DIFFICULTY_META[q.difficulty] || DIFFICULTY_META.NORMAL;
                    return (
                      <div
                        key={q.id}
                        className={`p-3.5 rounded-2xl border transition ${
                          q.type === 'SPECIAL'
                            ? 'bg-gradient-to-r from-indigo-950/80 to-purple-950/60 border-amber-400/40'
                            : done
                            ? 'bg-slate-950/50 border-slate-800/60 opacity-65'
                            : 'bg-[#0d1326] border-slate-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            onClick={() => handleCompleteQuest(q)}
                            className="flex items-start gap-3 text-left flex-1 cursor-pointer"
                          >
                            {done ? (
                              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                            ) : (
                              <Circle className="w-6 h-6 text-slate-500 shrink-0 mt-0.5" />
                            )}
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {q.type === 'SPECIAL' && (
                                  <span className="text-[10px] font-black px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                    오늘의 특별 퀘스트
                                  </span>
                                )}
                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${diff.color}`}>
                                  {diff.label}
                                </span>
                                <span className="text-[10px] font-bold text-amber-400">+{q.exp} EXP</span>
                              </div>
                              <p className={`text-sm font-bold ${done ? 'line-through text-slate-500' : 'text-white'}`}>
                                {q.emoji} {q.title}
                              </p>
                              <p className="text-xs text-slate-400">{q.description}</p>
                              <div className="flex flex-wrap gap-1 pt-0.5">
                                {q.stats.map((s) => (
                                  <span
                                    key={s}
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${STAT_CONFIG[s]?.bg} ${STAT_CONFIG[s]?.text}`}
                                  >
                                    {s} +{q.statPointsReward || 25}pt
                                  </span>
                                ))}
                              </div>
                            </div>
                          </button>

                          <div className="flex flex-col gap-1">
                            <button
                              onClick={() => openEditQuestModal(q)}
                              className="p-1.5 text-slate-500 hover:text-indigo-400 cursor-pointer"
                              aria-label="수정"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => deleteQuest(q.id)}
                              className="p-1.5 text-slate-500 hover:text-rose-400 cursor-pointer"
                              aria-label="삭제"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </>
        )}

        {/* ================= 3. 성장(캘린더 & 그래프) 탭 ================= */}
        {activeTab === 'GROWTH' && (
          <>
            {/* 캘린더 섹션 */}
            <section className="bg-[#0d1326] border border-indigo-500/25 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                  <CalendarIcon className="w-4 h-4 text-indigo-400" />
                  {calendarMonth.year}년 {calendarMonth.month}월 성장 캘린더
                </h3>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() =>
                      setCalendarMonth((prev) =>
                        prev.month === 1 ? { year: prev.year - 1, month: 12 } : { ...prev, month: prev.month - 1 }
                      )
                    }
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-300 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      setCalendarMonth((prev) =>
                        prev.month === 12 ? { year: prev.year + 1, month: 1 } : { ...prev, month: prev.month + 1 }
                      )
                    }
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-300 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 text-center text-[11px] text-slate-500 font-bold">
                {['일', '월', '화', '수', '목', '금', '토'].map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((dateKey, idx) => {
                  if (!dateKey) return <div key={`empty_${idx}`} className="h-10" />;
                  const log = state.dailyLogs[dateKey];
                  const hasActivity = (log?.completedQuestIds?.length || 0) > 0 || (log?.expEarned || 0) > 0;
                  const isSelected = selectedDate === dateKey;
                  return (
                    <button
                      key={dateKey}
                      onClick={() => setSelectedDate(dateKey)}
                      className={`h-10 rounded-xl flex flex-col items-center justify-center text-xs font-bold border transition cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-600 border-amber-400 text-white'
                          : hasActivity
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                          : 'bg-[#080c1a] border-slate-800/70 text-slate-400'
                      }`}
                    >
                      <span>{Number(dateKey.split('-')[2])}</span>
                      {hasActivity && <span className="w-1 h-1 rounded-full bg-amber-400 mt-0.5" />}
                    </button>
                  );
                })}
              </div>

              {/* 선택한 날짜 상세 기록 & 편집 */}
              <div className="pt-3 border-t border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-indigo-300">{selectedDate} 상세 기록</span>
                  <span className="text-xs font-bold text-amber-400">
                    획득 +{state.dailyLogs[selectedDate]?.expEarned || 0} EXP
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="bg-[#080c1a] border border-slate-800 rounded-xl p-2.5">
                    <span className="text-[10px] text-slate-400 block">공부 시간 (시간)</span>
                    <input
                      type="number"
                      step="0.5"
                      value={state.dailyLogs[selectedDate]?.studyHours ?? 0}
                      onChange={(e) => updateDailyLogField(selectedDate, 'studyHours', Number(e.target.value))}
                      className="w-full bg-transparent text-white font-bold mt-1 focus:outline-none"
                    />
                  </label>
                  <label className="bg-[#080c1a] border border-slate-800 rounded-xl p-2.5">
                    <span className="text-[10px] text-slate-400 block">체중 (kg)</span>
                    <input
                      type="number"
                      step="0.1"
                      value={state.dailyLogs[selectedDate]?.weight ?? 70}
                      onChange={(e) => updateDailyLogField(selectedDate, 'weight', Number(e.target.value))}
                      className="w-full bg-transparent text-white font-bold mt-1 focus:outline-none"
                    />
                  </label>
                  <label className="bg-[#080c1a] border border-slate-800 rounded-xl p-2.5">
                    <span className="text-[10px] text-slate-400 block">지출 금액 (원)</span>
                    <input
                      type="number"
                      step="1000"
                      value={state.dailyLogs[selectedDate]?.expense ?? 0}
                      onChange={(e) => updateDailyLogField(selectedDate, 'expense', Number(e.target.value))}
                      className="w-full bg-transparent text-white font-bold mt-1 focus:outline-none"
                    />
                  </label>
                  <label className="bg-[#080c1a] border border-slate-800 rounded-xl p-2.5">
                    <span className="text-[10px] text-slate-400 block">저축 금액 (원)</span>
                    <input
                      type="number"
                      step="10000"
                      value={state.dailyLogs[selectedDate]?.savings ?? 0}
                      onChange={(e) => updateDailyLogField(selectedDate, 'savings', Number(e.target.value))}
                      className="w-full bg-transparent text-white font-bold mt-1 focus:outline-none"
                    />
                  </label>
                </div>

                <input
                  type="text"
                  placeholder="오늘의 행동 메모를 남겨보세요..."
                  value={state.dailyLogs[selectedDate]?.memo || ''}
                  onChange={(e) => updateDailyLogField(selectedDate, 'memo', e.target.value)}
                  className="w-full bg-[#080c1a] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </section>

            {/* 성장 그래프 시각화 섹션 */}
            <section className="bg-[#0d1326] border border-indigo-500/25 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white">성장 데이터 추이</h3>
                <div className="flex gap-1">
                  {['7', '30', '90', 'ALL'].map((r) => (
                    <button
                      key={r}
                      onClick={() => setChartRange(r)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                        chartRange === r ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {r === 'ALL' ? '전체' : `${r}일`}
                    </button>
                  ))}
                </div>
              </div>

              {/* 일별 EXP 획득 바 차트 */}
              <div className="bg-[#080c1a] border border-slate-800 rounded-xl p-3">
                <p className="text-[11px] font-bold text-indigo-300 mb-2">일별 획득 EXP 추이</p>
                <div className="flex items-end gap-1.5 h-24 pt-4">
                  {filteredLogs.map((log) => {
                    const hPct = Math.min(100, Math.max(8, Math.round(((log.expEarned || 0) / 150) * 100)));
                    return (
                      <div key={log.date} className="flex-1 flex flex-col items-center gap-1">
                        <span className="text-[9px] text-amber-400 font-bold">{log.expEarned || 0}</span>
                        <div
                          className="w-full bg-gradient-to-t from-indigo-600 to-purple-400 rounded-t-md"
                          style={{ height: `${hPct}%` }}
                        />
                        <span className="text-[9px] text-slate-500">{log.date.slice(8)}일</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 최근 능력치 성장 로그 */}
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-slate-300">최근 능력치 상승 로그</p>
                {state.growthLogs.length === 0 ? (
                  <p className="text-[11px] text-slate-500">
                    퀘스트를 완료해 능력치 성장 포인트 100pt를 모으면 능력치가 +1 상승합니다!
                  </p>
                ) : (
                  state.growthLogs.slice(0, 5).map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between text-xs bg-[#080c1a] border border-slate-800 rounded-xl px-3 py-2"
                    >
                      <span className="text-slate-200">
                        <strong className="text-amber-400">{g.stat}</strong> 능력치 상승 (→ {g.newValue})
                      </span>
                      <span className="text-[10px] text-slate-400">{g.date}</span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}

        {/* ================= 4. 업적 & 상점 탭 ================= */}
        {activeTab === 'ACHIEVEMENT' && (
          <>
            {/* 현실 보상 상점 (명세 17번) */}
            <section className="bg-[#0d1326] border border-amber-500/30 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4 text-amber-400" />
                    현실 보상 상점
                  </h3>
                  <p className="text-[11px] text-slate-400">행동으로 모은 코인으로 나에게 보상을 선물하세요</p>
                </div>
                <span className="text-xs font-black text-amber-300">보유 {state.player.coins} 코인</span>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {state.shopRewards.map((rew) => (
                  <div
                    key={rew.id}
                    className="flex items-center justify-between bg-[#080c1a] border border-slate-800 rounded-xl p-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">
                        {rew.emoji} {rew.title}
                      </p>
                      <p className="text-[10px] text-slate-400">누적 교환: {rew.redeemedCount}회</p>
                    </div>
                    <button
                      onClick={() => redeemShopReward(rew)}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-3 py-2 rounded-xl cursor-pointer"
                    >
                      {rew.cost} 코인 교환
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={addShopReward} className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="나만의 현실 보상 추가 (예: 치킨 시켜먹기)"
                  value={newRewardTitle}
                  onChange={(e) => setNewRewardTitle(e.target.value)}
                  className="flex-1 bg-[#080c1a] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
                <input
                  type="number"
                  value={newRewardCost}
                  onChange={(e) => setNewRewardCost(e.target.value)}
                  className="w-20 bg-[#080c1a] border border-slate-800 rounded-xl px-2 py-2 text-xs text-center text-amber-300 font-bold"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 text-white text-xs font-bold px-3 py-2 rounded-xl cursor-pointer"
                >
                  등록
                </button>
              </form>
            </section>

            {/* 업적 & 칭호 리스트 (명세 16번) */}
            <section className="bg-[#0d1326] border border-indigo-500/25 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-purple-400" />
                  업적 & 칭호 도감 ({state.unlockedAchievements.length}/{ACHIEVEMENTS_LIST.length})
                </h3>
              </div>

              <div className="space-y-2">
                {ACHIEVEMENTS_LIST.map((ach) => {
                  const unlocked = state.unlockedAchievements.includes(ach.id);
                  return (
                    <div
                      key={ach.id}
                      className={`p-3 rounded-xl border flex items-center justify-between ${
                        unlocked
                          ? 'bg-indigo-950/50 border-amber-400/40'
                          : 'bg-[#080c1a] border-slate-800/70 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{ach.icon}</span>
                        <div>
                          <p className="text-xs font-black text-white">{ach.title}</p>
                          <p className="text-[11px] text-slate-400">{ach.desc}</p>
                          <span className="text-[10px] text-indigo-300 font-semibold">
                            칭호: 「{ach.badgeTitle}」
                          </span>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-black ${
                          unlocked ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {unlocked ? '달성 완료' : `+${ach.exp} EXP`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* ================= 5. 캐릭터 & 설정 탭 ================= */}
        {activeTab === 'CHARACTER' && (
          <>
            {/* 캐릭터 프로필 & 장착 칭호 변경 */}
            <section className="bg-[#0d1326] border border-indigo-500/25 rounded-2xl p-4 space-y-3">
              <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                <User className="w-4 h-4 text-indigo-400" />
                캐릭터 정보 & 칭호 장착
              </h3>

              <div className="space-y-2">
                <label className="block text-xs text-slate-400">
                  플레이어 이름
                  <input
                    type="text"
                    value={state.player.name}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        player: { ...prev.player, name: e.target.value },
                      }))
                    }
                    className="mt-1 w-full bg-[#080c1a] border border-slate-800 rounded-xl px-3 py-2 text-sm font-bold text-white"
                  />
                </label>

                <label className="block text-xs text-slate-400">
                  대표 칭호 선택
                  <select
                    value={state.player.title}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        player: { ...prev.player, title: e.target.value },
                      }))
                    }
                    className="mt-1 w-full bg-[#080c1a] border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-amber-300"
                  >
                    {state.player.unlockedTitles.map((t) => (
                      <option key={t} value={t}>
                        「{t}」
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>

            {/* 능력치 직접 수정 (명세 3번) */}
            <section className="bg-[#0d1326] border border-indigo-500/25 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white">9대 능력치 직접 조정 (최대 100)</h3>
                <span className="text-[11px] text-amber-400">기준값 20 = 또래 평균</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {STAT_KEYS.map((key) => {
                  const cfg = STAT_CONFIG[key];
                  return (
                    <div key={key} className="bg-[#080c1a] border border-slate-800 rounded-xl p-2.5">
                      <span className={`text-[11px] font-bold block ${cfg.text}`}>
                        {cfg.emoji} {key}
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={state.player.stats[key]}
                        onChange={(e) => {
                          const val = Math.min(100, Math.max(0, Number(e.target.value)));
                          setState((prev) => ({
                            ...prev,
                            player: {
                              ...prev.player,
                              stats: { ...prev.player.stats, [key]: val },
                            },
                          }));
                        }}
                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-sm font-black text-white text-center"
                      />
                    </div>
                  );
                })}
              </div>
            </section>

            {/* UX 설정 & JSON 백업/복원/초기화 (명세 20, 21번) */}
            <section className="bg-[#0d1326] border border-indigo-500/25 rounded-2xl p-4 space-y-3">
              <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-slate-400" />
                환경 설정 & 데이터 관리
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between bg-[#080c1a] border border-slate-800 rounded-xl p-3">
                  <span>경험치/레벨업 애니메이션</span>
                  <button
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, animations: !prev.settings.animations },
                      }))
                    }
                    className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                      state.settings.animations ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {state.settings.animations ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="flex items-center justify-between bg-[#080c1a] border border-slate-800 rounded-xl p-3">
                  <span>퀘스트 완료 진동 피드백</span>
                  <button
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, vibration: !prev.settings.vibration },
                      }))
                    }
                    className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                      state.settings.vibration ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {state.settings.vibration ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="flex items-center justify-between bg-[#080c1a] border border-slate-800 rounded-xl p-3">
                  <span>글씨 크기 조절</span>
                  <div className="flex gap-1">
                    {[
                      { id: 'small', label: '작게' },
                      { id: 'normal', label: '보통' },
                      { id: 'large', label: '크게' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, fontSize: f.id },
                          }))
                        }
                        className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                          state.settings.fontSize === f.id ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* JSON 백업 및 복원 */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={exportJsonBackup}
                  className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  JSON 백업
                </button>
                <label className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold py-2.5 rounded-xl cursor-pointer">
                  <Upload className="w-4 h-4 text-sky-400" />
                  JSON 복원
                  <input type="file" accept=".json" onChange={importJsonBackup} className="hidden" />
                </label>
              </div>

              {/* 2단계 경고 확인 후 데이터 초기화 */}
              <div className="pt-2">
                {resetStep === 0 ? (
                  <button
                    onClick={() => setResetStep(1)}
                    className="w-full flex items-center justify-center gap-1.5 bg-rose-950/40 hover:bg-rose-950/70 border border-rose-500/30 text-rose-300 text-xs font-bold py-2.5 rounded-xl cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    전체 데이터 초기화
                  </button>
                ) : (
                  <div className="bg-rose-950/70 border border-rose-500 rounded-xl p-3 space-y-2 text-center">
                    <p className="text-xs font-bold text-rose-200 flex items-center justify-center gap-1">
                      <ShieldAlert className="w-4 h-4 text-rose-400" />
                      정말 초기화할까요? Lv.22 초기 상태로 되돌아갑니다.
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setResetStep(0)}
                        className="flex-1 py-2 rounded-lg bg-slate-800 text-xs font-bold text-slate-200 cursor-pointer"
                      >
                        취소
                      </button>
                      <button
                        onClick={() => {
                          const fresh = createInitialState(todayStr);
                          setState(fresh);
                          setResetStep(0);
                          triggerFeedback('초기 설정(Lv.22)으로 초기화되었습니다');
                        }}
                        className="flex-1 py-2 rounded-lg bg-rose-600 text-xs font-black text-white cursor-pointer"
                      >
                        확인 및 초기화
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      {/* 하단 모바일 네비게이션 (명세 19번: 5개 메뉴) */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-[#080d1e]/95 backdrop-blur-md border-t border-indigo-500/20">
        <div className="max-w-xl mx-auto grid grid-cols-5 py-2">
          {[
            { id: 'HOME', label: '홈', icon: Home },
            { id: 'QUEST', label: '퀘스트', icon: Swords },
            { id: 'GROWTH', label: '성장', icon: BarChart3 },
            { id: 'ACHIEVEMENT', label: '업적', icon: Trophy },
            { id: 'CHARACTER', label: '캐릭터', icon: User },
          ].map((nav) => {
            const Icon = nav.icon;
            const active = activeTab === nav.id;
            return (
              <button
                key={nav.id}
                onClick={() => setActiveTab(nav.id)}
                className={`flex flex-col items-center justify-center gap-1 py-1 transition cursor-pointer ${
                  active ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'scale-110' : ''}`} />
                <span className="text-[10px] font-bold">{nav.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* EXP 획득 토스트 알림 */}
      {toast && (
        <div
          className={`fixed top-20 inset-x-0 mx-auto max-w-sm px-4 z-50 pointer-events-none ${
            state.settings.animations ? 'animate-bounce' : ''
          }`}
        >
          <div className="bg-indigo-950/95 border border-amber-400/60 rounded-2xl px-4 py-3 shadow-2xl text-center">
            <p className="text-xs font-black text-amber-300">{toast.message}</p>
            {toast.subMessage && <p className="text-[11px] text-slate-200 mt-0.5">{toast.subMessage}</p>}
          </div>
        </div>
      )}

      {/* 레벨업 축하 모달 (명세 4번) */}
      {levelUpInfo && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0d1326] border-2 border-amber-400 rounded-3xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl">
            <p className="text-xs font-black tracking-widest text-amber-400">✨ LEVEL UP! ✨</p>
            <h2 className="text-3xl font-black text-white">
              Lv.{levelUpInfo.from} → <span className="text-amber-400">Lv.{levelUpInfo.to}</span>
            </h2>
            <p className="text-sm font-bold text-indigo-300">「당신은 어제보다 강해졌다.」</p>
            <div className="bg-[#080c1a] border border-indigo-500/30 rounded-xl p-3">
              <p className="text-[11px] text-slate-400">현재 적용 칭호</p>
              <p className="text-xs font-black text-amber-300 mt-0.5">「{levelUpInfo.title}」</p>
            </div>
            <button
              onClick={() => setLevelUpInfo(null)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-sm cursor-pointer"
            >
              계속 현실 플레이하기
            </button>
          </div>
        </div>
      )}

      {/* 일일 리포트 모달 (명세 18번) */}
      {dailyReportOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0d1326] border border-indigo-500/40 rounded-3xl p-5 max-w-sm w-full space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black text-amber-400">DAILY REPORT</span>
                <h3 className="text-base font-black text-white">오늘의 현실 결산 리포트</h3>
              </div>
              <button onClick={() => setDailyReportOpen(false)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#080c1a] border border-slate-800 rounded-2xl p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">오늘 완료한 퀘스트</span>
                <span className="font-black text-white">
                  {todayCompletedCount} / {todayQuests.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">오늘 획득 EXP</span>
                <span className="font-black text-amber-400">+{todayLog.expEarned || 0} EXP</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">가장 많이 성장한 능력치</span>
                <span className="font-black text-indigo-300">{topTodayStat}</span>
              </div>
              <p className="text-[11px] text-emerald-300 pt-2 border-t border-slate-800">
                「오늘은 완벽하지 않았더라도 실제 행동을 통해 어제보다 성장했다.」
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <label className="block">
                <span className="text-slate-400">오늘 만족도 (1~10): {todayLog.satisfaction ?? 8}점</span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={todayLog.satisfaction ?? 8}
                  onChange={(e) => updateDailyLogField(todayStr, 'satisfaction', Number(e.target.value))}
                  className="w-full mt-1"
                />
              </label>

              <label className="block">
                <span className="text-slate-400">내일의 핵심 목표</span>
                <input
                  type="text"
                  placeholder="내일 가장 먼저 실행할 한 가지"
                  value={todayLog.tomorrowGoal || ''}
                  onChange={(e) => updateDailyLogField(todayStr, 'tomorrowGoal', e.target.value)}
                  className="w-full mt-1 bg-[#080c1a] border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </label>
            </div>

            <button
              onClick={() => {
                setDailyReportOpen(false);
                triggerFeedback('일일 리포트가 저장되었습니다!');
              }}
              className="w-full py-2.5 rounded-xl bg-indigo-600 text-white font-black text-xs cursor-pointer"
            >
              결산 저장 완료
            </button>
          </div>
        </div>
      )}

      {/* 사용자 맞춤 퀘스트 생성/수정 모달 (명세 7번) */}
      {questModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={saveQuestForm}
            className="bg-[#0d1326] border border-indigo-500/40 rounded-3xl p-5 max-w-sm w-full space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-white">
                {editingQuest ? '퀘스트 수정' : '새 퀘스트 생성'}
              </h3>
              <button type="button" onClick={() => setQuestModalOpen(false)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="text"
              required
              placeholder="퀘스트 이름 (예: 전공 논문 2편 요약)"
              value={qForm.title}
              onChange={(e) => setQForm({ ...qForm, title: e.target.value })}
              className="w-full bg-[#080c1a] border border-slate-800 rounded-xl px-3 py-2.5 text-white font-bold"
            />

            <input
              type="text"
              placeholder="설명 (목표 기준)"
              value={qForm.description}
              onChange={(e) => setQForm({ ...qForm, description: e.target.value })}
              className="w-full bg-[#080c1a] border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
            />

            <div className="grid grid-cols-2 gap-2">
              <label>
                <span className="text-[10px] text-slate-400">관련 능력치</span>
                <select
                  value={qForm.stat}
                  onChange={(e) => setQForm({ ...qForm, stat: e.target.value })}
                  className="mt-1 w-full bg-[#080c1a] border border-slate-800 rounded-xl px-2.5 py-2 text-white font-bold"
                >
                  {STAT_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {STAT_CONFIG[k].emoji} {k} ({STAT_CONFIG[k].label})
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="text-[10px] text-slate-400">난이도</span>
                <select
                  value={qForm.difficulty}
                  onChange={(e) => {
                    const d = e.target.value;
                    setQForm({
                      ...qForm,
                      difficulty: d,
                      exp: DIFFICULTY_META[d]?.defaultExp || 20,
                    });
                  }}
                  className="mt-1 w-full bg-[#080c1a] border border-slate-800 rounded-xl px-2.5 py-2 text-white font-bold"
                >
                  {Object.keys(DIFFICULTY_META).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label>
                <span className="text-[10px] text-slate-400">EXP 보상</span>
                <input
                  type="number"
                  min={5}
                  max={300}
                  value={qForm.exp}
                  onChange={(e) => setQForm({ ...qForm, exp: Number(e.target.value) })}
                  className="mt-1 w-full bg-[#080c1a] border border-slate-800 rounded-xl px-2.5 py-2 text-amber-400 font-black"
                />
              </label>

              <label>
                <span className="text-[10px] text-slate-400">퀘스트 유형</span>
                <select
                  value={qForm.type}
                  onChange={(e) => setQForm({ ...qForm, type: e.target.value })}
                  className="mt-1 w-full bg-[#080c1a] border border-slate-800 rounded-xl px-2.5 py-2 text-white font-bold"
                >
                  <option value="CUSTOM">사용자 퀘스트</option>
                  <option value="DAILY">일일 퀘스트</option>
                  <option value="WEEKLY">주간 퀘스트</option>
                  <option value="HIDDEN">히든 퀘스트</option>
                </select>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs cursor-pointer"
            >
              {editingQuest ? '수정 완료' : '퀘스트 등록하기'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}