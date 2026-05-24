import { useEffect, useState } from 'react';
import api from '../services/api';
import { format, addDays, subDays } from 'date-fns';
import { ko } from 'date-fns/locale';

const categoryLabels = { cardio: '유산소', strength: '근력', flexibility: '유연성', balance: '균형' };
const categoryColors = { cardio: 'bg-orange-100 text-orange-700', strength: 'bg-blue-100 text-blue-700', flexibility: 'bg-green-100 text-green-700', balance: 'bg-purple-100 text-purple-700' };

export default function WorkoutLog() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [exercises, setExercises] = useState([]);
  const [todayLog, setTodayLog] = useState(null);
  const [loggedExercises, setLoggedExercises] = useState([]);
  const [notes, setNotes] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [exerciseForm, setExerciseForm] = useState({ sets: '', reps: '', duration: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/exercises').then((res) => setExercises(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    api.get(`/workouts/date/${selectedDate}`).then((res) => {
      if (res.data) {
        setTodayLog(res.data);
        setLoggedExercises(res.data.exercises || []);
        setNotes(res.data.notes || '');
      } else {
        setTodayLog(null);
        setLoggedExercises([]);
        setNotes('');
      }
    }).catch(console.error);
  }, [selectedDate]);

  const filteredExercises = exercises.filter((ex) => {
    const matchSearch = ex.name.includes(searchTerm) || ex.muscle_group?.includes(searchTerm);
    const matchCategory = filterCategory === 'all' || ex.category === filterCategory;
    return matchSearch && matchCategory;
  });

  const addExercise = () => {
    if (!selectedExercise) return;
    const duration = Number(exerciseForm.duration) || 0;
    const calories = parseFloat((selectedExercise.calories_per_minute * duration).toFixed(1));
    const newEx = {
      exercise_id: selectedExercise.id,
      name: selectedExercise.name,
      category: selectedExercise.category,
      sets: exerciseForm.sets ? Number(exerciseForm.sets) : null,
      reps: exerciseForm.reps ? Number(exerciseForm.reps) : null,
      duration,
      calories,
    };
    setLoggedExercises((prev) => [...prev, newEx]);
    setShowModal(false);
    setSelectedExercise(null);
    setExerciseForm({ sets: '', reps: '', duration: '' });
    setSearchTerm('');
  };

  const removeExercise = (idx) => setLoggedExercises((prev) => prev.filter((_, i) => i !== idx));

  const saveWorkout = async () => {
    if (loggedExercises.length === 0) {
      setMessage('운동을 추가해주세요');
      return;
    }
    setSaving(true);
    try {
      await api.post('/workouts', { log_date: selectedDate, notes, exercises: loggedExercises });
      setMessage('✅ 운동 기록이 저장되었습니다!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('저장에 실패했습니다');
    } finally {
      setSaving(false);
    }
  };

  const totalCalories = loggedExercises.reduce((sum, ex) => sum + (ex.calories || 0), 0);
  const totalDuration = loggedExercises.reduce((sum, ex) => sum + (ex.duration || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">📝 운동 기록</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => setSelectedDate(format(subDays(new Date(selectedDate), 1), 'yyyy-MM-dd'))} className="btn-secondary px-3 py-1.5">←</button>
          <input
            type="date"
            className="input w-auto"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <button onClick={() => setSelectedDate(format(addDays(new Date(selectedDate), 1), 'yyyy-MM-dd'))} className="btn-secondary px-3 py-1.5">→</button>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-semibold text-gray-700">
            {format(new Date(selectedDate), 'yyyy년 M월 d일 EEEE', { locale: ko })}
          </h2>
          {todayLog && <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">기록 있음</span>}
        </div>
        <div className="flex gap-4 text-sm text-gray-500">
          <span>⏱ 총 {totalDuration}분</span>
          <span>🔥 {totalCalories.toFixed(0)} kcal</span>
        </div>
      </div>

      {/* 운동 목록 */}
      <div className="card space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">운동 목록</h2>
          <button onClick={() => setShowModal(true)} className="btn-primary px-3 py-1.5 text-sm">+ 운동 추가</button>
        </div>

        {loggedExercises.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <div className="text-4xl mb-2">🏋️</div>
            <p>운동을 추가해주세요</p>
          </div>
        ) : (
          loggedExercises.map((ex, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${categoryColors[ex.category]}`}>
                  {categoryLabels[ex.category]}
                </span>
                <div>
                  <p className="font-medium text-gray-800">{ex.name}</p>
                  <p className="text-xs text-gray-500">
                    {ex.sets ? `${ex.sets}세트 ` : ''}
                    {ex.reps ? `${ex.reps}회 ` : ''}
                    {ex.duration ? `${ex.duration}분` : ''}
                    {ex.calories ? ` · ${ex.calories.toFixed(0)} kcal` : ''}
                  </p>
                </div>
              </div>
              <button onClick={() => removeExercise(idx)} className="text-red-400 hover:text-red-600 text-sm">삭제</button>
            </div>
          ))
        )}
      </div>

      {/* 메모 */}
      <div className="card">
        <label className="label">메모 (선택)</label>
        <textarea
          className="input resize-none"
          rows={3}
          placeholder="오늘 운동 소감을 남겨보세요..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {message && (
        <div className={`px-4 py-3 rounded-lg text-sm ${message.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
          {message}
        </div>
      )}

      <button onClick={saveWorkout} disabled={saving} className="btn-primary w-full py-3 text-base">
        {saving ? '저장 중...' : '💾 운동 기록 저장'}
      </button>

      {/* 운동 추가 모달 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[80vh] flex flex-col">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold text-lg">운동 선택</h3>
              <button onClick={() => { setShowModal(false); setSelectedExercise(null); }} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>

            {!selectedExercise ? (
              <>
                <div className="p-4 space-y-3">
                  <input
                    className="input"
                    placeholder="운동 검색..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <div className="flex gap-2 flex-wrap">
                    {['all', 'cardio', 'strength', 'flexibility', 'balance'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setFilterCategory(cat)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filterCategory === cat ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      >
                        {cat === 'all' ? '전체' : categoryLabels[cat]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="overflow-y-auto flex-1 px-4 pb-4 space-y-2">
                  {filteredExercises.map((ex) => (
                    <button
                      key={ex.id}
                      onClick={() => setSelectedExercise(ex)}
                      className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${categoryColors[ex.category]}`}>{categoryLabels[ex.category]}</span>
                        <span className="font-medium">{ex.name}</span>
                      </div>
                      {ex.muscle_group && <p className="text-xs text-gray-400 mt-1">{ex.muscle_group}</p>}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="p-4 space-y-4 flex-1">
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="font-semibold text-blue-800">{selectedExercise.name}</p>
                  <p className="text-xs text-blue-600">{selectedExercise.description}</p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="label">세트</label>
                    <input type="number" className="input" placeholder="세트 수" value={exerciseForm.sets} onChange={(e) => setExerciseForm({ ...exerciseForm, sets: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">횟수</label>
                    <input type="number" className="input" placeholder="횟수" value={exerciseForm.reps} onChange={(e) => setExerciseForm({ ...exerciseForm, reps: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">시간(분)</label>
                    <input type="number" className="input" placeholder="분" value={exerciseForm.duration} onChange={(e) => setExerciseForm({ ...exerciseForm, duration: e.target.value })} />
                  </div>
                </div>
                {exerciseForm.duration && (
                  <p className="text-sm text-orange-600">
                    예상 칼로리: {(selectedExercise.calories_per_minute * Number(exerciseForm.duration)).toFixed(0)} kcal
                  </p>
                )}
                <div className="flex gap-3 mt-auto">
                  <button onClick={() => setSelectedExercise(null)} className="btn-secondary flex-1">← 다시 선택</button>
                  <button onClick={addExercise} className="btn-primary flex-1">추가하기</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
