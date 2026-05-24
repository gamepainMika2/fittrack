import { useEffect, useState } from 'react';
import api from '../services/api';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { format, eachDayOfInterval, subDays } from 'date-fns';
import { ko } from 'date-fns/locale';

const CATEGORY_COLORS = { cardio: '#f97316', strength: '#3b82f6', flexibility: '#22c55e', balance: '#a855f7' };
const CATEGORY_LABELS = { cardio: '유산소', strength: '근력', flexibility: '유연성', balance: '균형' };
const PIE_COLORS = ['#f97316', '#3b82f6', '#22c55e', '#a855f7'];

export default function Stats() {
  const [summary, setSummary] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [summaryRes, weeklyRes] = await Promise.all([
          api.get('/stats/summary'),
          api.get('/stats/weekly'),
        ]);
        setSummary(summaryRes.data);

        // 지난 7일 날짜 채우기 (기록 없는 날 = 0)
        const last7 = eachDayOfInterval({ start: subDays(new Date(), 6), end: new Date() });
        const weekMap = {};
        weeklyRes.data.forEach((d) => { weekMap[d.log_date] = d; });
        const filled = last7.map((date) => {
          const key = format(date, 'yyyy-MM-dd');
          return {
            date: format(date, 'M/d EEE', { locale: ko }),
            칼로리: weekMap[key] ? Math.round(weekMap[key].total_calories) : 0,
            시간: weekMap[key] ? weekMap[key].total_duration : 0,
            운동수: weekMap[key] ? weekMap[key].exercise_count : 0,
          };
        });
        setWeeklyData(filled);
      } catch (err) {
        console.error(err);
      }
    };
    fetchAll();
  }, []);

  useEffect(() => {
    const [year, month] = selectedMonth.split('-');
    api.get(`/stats/monthly?year=${year}&month=${month}`).then((res) => {
      const data = res.data.map((d) => ({
        date: format(new Date(d.log_date), 'd일'),
        칼로리: Math.round(d.total_calories),
        시간: d.total_duration,
      }));
      setMonthlyData(data);
    }).catch(console.error);
  }, [selectedMonth]);

  const pieData = (summary?.category_breakdown || []).map((cat) => ({
    name: CATEGORY_LABELS[cat.category] || cat.category,
    value: cat.count,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">📊 운동 통계</h1>

      {/* 요약 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '총 운동 횟수', value: `${summary?.total_workouts || 0}회`, icon: '🏋️', color: 'text-blue-600' },
          { label: '이번 주 운동', value: `${summary?.this_week_workouts || 0}회`, icon: '📅', color: 'text-green-600' },
          { label: '총 소모 칼로리', value: `${Math.round(summary?.total_calories || 0).toLocaleString()} kcal`, icon: '🔥', color: 'text-orange-600' },
          { label: '평균 칼로리', value: `${Math.round(summary?.avg_calories || 0)} kcal`, icon: '📈', color: 'text-purple-600' },
        ].map((s) => (
          <div key={s.label} className="card text-center">
            <div className="text-3xl mb-1">{s.icon}</div>
            <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-gray-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* 주간 칼로리 차트 */}
      <div className="card">
        <h2 className="font-semibold mb-4">최근 7일 칼로리 소모</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => [`${v} kcal`, '칼로리']} />
            <Bar dataKey="칼로리" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 주간 운동 시간 차트 */}
      <div className="card">
        <h2 className="font-semibold mb-4">최근 7일 운동 시간 (분)</h2>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => [`${v}분`, '운동 시간']} />
            <Line type="monotone" dataKey="시간" stroke="#22c55e" strokeWidth={2} dot={{ r: 4, fill: '#22c55e' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* 월별 통계 */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">월별 운동 기록</h2>
          <input
            type="month"
            className="input w-auto text-sm"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
        </div>
        {monthlyData.length === 0 ? (
          <p className="text-center text-gray-400 py-8">이 달의 운동 기록이 없습니다</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => [`${v} kcal`, '칼로리']} />
              <Bar dataKey="칼로리" fill="#f97316" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* 카테고리 분포 파이 차트 */}
      {pieData.length > 0 && (
        <div className="card">
          <h2 className="font-semibold mb-4">운동 종류 분포</h2>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="50%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {pieData.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 flex-1">
              {pieData.map((d, idx) => (
                <div key={d.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                  <span className="text-sm text-gray-700">{d.name}: {d.value}회</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
