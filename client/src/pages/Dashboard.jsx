import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

const goalLabels = {
  weight_loss: '체중 감량 🔥',
  muscle_gain: '근력 강화 💪',
  flexibility: '유연성 향상 🧘',
  endurance: '지구력 향상 🏃',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recentLogs, setRecentLogs] = useState([]);
  const [todayLog, setTodayLog] = useState(null);
  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, logsRes, todayRes] = await Promise.all([
          api.get('/stats/summary'),
          api.get('/workouts'),
          api.get(`/workouts/date/${today}`),
        ]);
        setSummary(summaryRes.data);
        setRecentLogs(logsRes.data.slice(0, 5));
        setTodayLog(todayRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, [today]);

  const categoryLabels = { cardio: '유산소', strength: '근력', flexibility: '유연성', balance: '균형' };
  const categoryColors = { cardio: 'bg-orange-100 text-orange-700', strength: 'bg-blue-100 text-blue-700', flexibility: 'bg-green-100 text-green-700', balance: 'bg-purple-100 text-purple-700' };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            안녕하세요, {user?.name}님! 👋
          </h1>
          <p className="text-gray-500 mt-1">
            {format(new Date(), 'yyyy년 M월 d일 EEEE', { locale: ko })} ·{' '}
            목표: <span className="text-blue-600 font-medium">{goalLabels[user?.goal] || ''}</span>
          </p>
        </div>
        <Link to="/workout" className="btn-primary">+ 운동 기록</Link>
      </div>

      {/* 오늘의 운동 상태 */}
      <div className={`rounded-xl p-6 ${todayLog ? 'bg-green-50 border border-green-200' : 'bg-blue-50 border border-blue-200'}`}>
        {todayLog ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-700 font-semibold text-lg">✅ 오늘 운동 완료!</p>
              <p className="text-green-600 text-sm mt-1">
                {todayLog.total_duration}분 운동 · {Math.round(todayLog.total_calories)} kcal 소모
              </p>
            </div>
            <Link to="/workout" className="text-green-700 font-medium text-sm hover:underline">기록 수정 →</Link>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-700 font-semibold text-lg">오늘 운동을 아직 안 했어요!</p>
              <p className="text-blue-500 text-sm mt-1">지금 시작해볼까요?</p>
            </div>
            <Link to="/recommendations" className="btn-primary">추천 루틴 보기</Link>
          </div>
        )}
      </div>

      {/* 주요 통계 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '이번 주 운동', value: `${summary?.this_week_workouts || 0}회`, icon: '📅', color: 'text-blue-600' },
          { label: '총 운동 횟수', value: `${summary?.total_workouts || 0}회`, icon: '🏋️', color: 'text-green-600' },
          { label: '총 칼로리', value: `${Math.round(summary?.total_calories || 0)} kcal`, icon: '🔥', color: 'text-orange-600' },
          { label: '총 운동 시간', value: `${Math.round((summary?.total_duration || 0) / 60)}시간`, icon: '⏱️', color: 'text-purple-600' },
        ].map((stat) => (
          <div key={stat.label} className="card text-center">
            <div className="text-3xl mb-2">{stat.icon}</div>
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* 운동 카테고리 분포 */}
      {summary?.category_breakdown?.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">운동 카테고리 분포</h2>
          <div className="flex gap-2 flex-wrap">
            {summary.category_breakdown.map((cat) => (
              <div key={cat.category} className={`px-3 py-1.5 rounded-full text-sm font-medium ${categoryColors[cat.category] || 'bg-gray-100 text-gray-700'}`}>
                {categoryLabels[cat.category]} {cat.count}회
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 최근 운동 기록 */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">최근 운동 기록</h2>
          <Link to="/workout" className="text-blue-600 text-sm hover:underline">전체 보기</Link>
        </div>
        {recentLogs.length === 0 ? (
          <p className="text-gray-400 text-center py-8">아직 운동 기록이 없어요. 첫 운동을 기록해보세요!</p>
        ) : (
          <div className="space-y-3">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                <div>
                  <p className="font-medium text-gray-800">
                    {format(new Date(log.log_date), 'M월 d일 EEEE', { locale: ko })}
                  </p>
                  <p className="text-sm text-gray-500">
                    {log.exercise_count}가지 운동 · {log.total_duration}분
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-orange-500">{Math.round(log.total_calories)} kcal</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 빠른 메뉴 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { path: '/workout', label: '운동 기록', icon: '📝', desc: '오늘 운동 기록하기' },
          { path: '/stats', label: '통계 보기', icon: '📊', desc: '운동 현황 분석' },
          { path: '/recommendations', label: '운동 추천', icon: '💡', desc: '맞춤 루틴 추천' },
          { path: '/community', label: '커뮤니티', icon: '👥', desc: '운동 인증하기' },
        ].map((item) => (
          <Link key={item.path} to={item.path} className="card hover:shadow-md transition-shadow cursor-pointer text-center group">
            <div className="text-3xl mb-2 group-hover:scale-110 transition-transform inline-block">{item.icon}</div>
            <p className="font-semibold text-gray-800">{item.label}</p>
            <p className="text-xs text-gray-400 mt-1">{item.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
