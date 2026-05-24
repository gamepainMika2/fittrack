import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { format } from 'date-fns';

const goalLabels = { weight_loss: '체중 감량', muscle_gain: '근력 강화', flexibility: '유연성 향상', endurance: '지구력 향상' };
const goalIcons = { weight_loss: '🔥', muscle_gain: '💪', flexibility: '🧘', endurance: '🏃' };
const difficultyColors = { beginner: 'bg-green-100 text-green-700', intermediate: 'bg-yellow-100 text-yellow-700', advanced: 'bg-red-100 text-red-700' };
const difficultyLabels = { beginner: '초급', intermediate: '중급', advanced: '고급' };
const categoryLabels = { cardio: '유산소', strength: '근력', flexibility: '유연성', balance: '균형' };

export default function Recommendations() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/recommendations')
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const startRoutine = async (routine) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const exercises = routine.exercises.map((ex) => ({
      exercise_id: ex.exercise_id,
      name: ex.name,
      category: ex.category,
      sets: ex.sets,
      reps: ex.reps,
      duration: ex.duration || 0,
      calories: parseFloat(((ex.calories_per_minute || 5) * (ex.duration || 0)).toFixed(1)),
    }));

    try {
      await api.post('/workouts', {
        log_date: today,
        notes: `${routine.name} 루틴 실시`,
        exercises,
      });
      navigate('/workout');
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-400">불러오는 중...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">💡 운동 추천</h1>
      </div>

      {/* 사용자 정보 카드 */}
      {data && (
        <div className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-sm text-gray-500">현재 목표</p>
              <p className="text-xl font-bold text-blue-700">
                {goalIcons[data.user_goal]} {data.goal_label}
              </p>
            </div>
            {data.bmi && (
              <div className="text-center">
                <p className="text-sm text-gray-500">나의 BMI</p>
                <p className="text-2xl font-bold text-gray-800">{data.bmi}</p>
                <p className={`text-xs font-medium px-2 py-0.5 rounded-full inline-block mt-1 ${
                  data.bmi_status === '정상' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                }`}>{data.bmi_status}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-gray-400">목표를 바꾸려면</p>
              <a href="/profile" className="text-blue-600 text-sm hover:underline font-medium">프로필 수정 →</a>
            </div>
          </div>
        </div>
      )}

      {/* BMI 설명 */}
      <div className="card">
        <h2 className="font-semibold mb-3">BMI 기준표</h2>
        <div className="flex gap-2 flex-wrap text-xs">
          {[['18.5 미만', '저체중', 'bg-blue-100 text-blue-700'], ['18.5~22.9', '정상', 'bg-green-100 text-green-700'], ['23~24.9', '과체중', 'bg-yellow-100 text-yellow-700'], ['25 이상', '비만', 'bg-red-100 text-red-700']].map(([range, label, color]) => (
            <div key={label} className={`px-3 py-1.5 rounded-full font-medium ${color}`}>{range}: {label}</div>
          ))}
        </div>
      </div>

      {/* 추천 루틴 목록 */}
      <div>
        <h2 className="text-lg font-semibold mb-3">
          {goalIcons[data?.user_goal]} 추천 루틴 ({data?.routines?.length || 0}개)
        </h2>
        {data?.routines?.length === 0 ? (
          <div className="card text-center text-gray-400 py-10">추천 루틴이 없습니다</div>
        ) : (
          <div className="space-y-4">
            {data?.routines?.map((routine) => (
              <div key={routine.id} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-lg">{routine.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${difficultyColors[routine.difficulty]}`}>
                        {difficultyLabels[routine.difficulty]}
                      </span>
                    </div>
                    <p className="text-gray-500 text-sm mt-1">{routine.description}</p>
                    <p className="text-blue-600 text-sm mt-1">⏱ 예상 소요: {routine.estimated_duration}분</p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => setExpanded(expanded === routine.id ? null : routine.id)}
                      className="btn-secondary text-sm px-3 py-1.5"
                    >
                      {expanded === routine.id ? '접기' : '상세보기'}
                    </button>
                    <button
                      onClick={() => startRoutine(routine)}
                      className="btn-primary text-sm px-3 py-1.5"
                    >
                      오늘 시작
                    </button>
                  </div>
                </div>

                {expanded === routine.id && (
                  <div className="mt-4 border-t border-gray-100 pt-4 space-y-2">
                    {routine.exercises?.map((ex, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                        <span className="text-gray-400 text-sm w-5 text-center">{ex.order_index}</span>
                        <div className="flex-1">
                          <span className="font-medium text-sm">{ex.name}</span>
                          <span className="text-xs text-gray-400 ml-2">{categoryLabels[ex.category]}</span>
                        </div>
                        <div className="text-xs text-gray-500 text-right">
                          {ex.sets ? `${ex.sets}세트 ` : ''}
                          {ex.reps ? `${ex.reps}회 ` : ''}
                          {ex.duration ? `${ex.duration}분` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
