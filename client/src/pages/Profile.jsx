import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const goalOptions = [
  { value: 'weight_loss', label: '체중 감량', icon: '🔥' },
  { value: 'muscle_gain', label: '근력 강화', icon: '💪' },
  { value: 'flexibility', label: '유연성 향상', icon: '🧘' },
  { value: 'endurance', label: '지구력 향상', icon: '🏃' },
];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: '', age: '', gender: '', weight: '', height: '', goal: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/profile').then((res) => {
      const u = res.data;
      setForm({
        name: u.name || '',
        age: u.age || '',
        gender: u.gender || '',
        weight: u.weight || '',
        height: u.height || '',
        goal: u.goal || 'weight_loss',
      });
    }).catch(console.error);
  }, []);

  const bmi = form.weight && form.height
    ? (Number(form.weight) / Math.pow(Number(form.height) / 100, 2)).toFixed(1)
    : null;

  const bmiStatus = bmi
    ? bmi < 18.5 ? '저체중' : bmi < 23 ? '정상' : bmi < 25 ? '과체중' : '비만'
    : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      await api.put('/profile', form);
      updateUser({ name: form.name, goal: form.goal });
      setMessage('✅ 프로필이 업데이트되었습니다!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('저장에 실패했습니다');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">👤 프로필 설정</h1>

      {/* BMI 카드 */}
      {bmi && (
        <div className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">현재 BMI</p>
              <p className="text-3xl font-bold text-blue-700">{bmi}</p>
            </div>
            <div className={`px-4 py-2 rounded-full font-semibold text-sm ${
              bmiStatus === '정상' ? 'bg-green-100 text-green-700'
              : bmiStatus === '저체중' ? 'bg-blue-100 text-blue-700'
              : 'bg-orange-100 text-orange-700'
            }`}>
              {bmiStatus}
            </div>
          </div>
          <div className="mt-3 text-xs text-gray-500">
            키 {form.height}cm · 체중 {form.weight}kg
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-5">
        <div>
          <label className="label">이름</label>
          <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="label">나이</label>
            <input type="number" className="input" placeholder="나이" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
          </div>
          <div>
            <label className="label">체중 (kg)</label>
            <input type="number" step="0.1" className="input" placeholder="kg" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
          </div>
          <div>
            <label className="label">키 (cm)</label>
            <input type="number" className="input" placeholder="cm" value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="label">성별</label>
          <div className="flex gap-3">
            {[{ value: 'male', label: '남성' }, { value: 'female', label: '여성' }, { value: 'other', label: '기타' }].map((g) => (
              <button
                key={g.value}
                type="button"
                onClick={() => setForm({ ...form, gender: g.value })}
                className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
                  form.gender === g.value ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">운동 목표</label>
          <div className="grid grid-cols-2 gap-3">
            {goalOptions.map((g) => (
              <button
                key={g.value}
                type="button"
                onClick={() => setForm({ ...form, goal: g.value })}
                className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-colors ${
                  form.goal === g.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <span className="text-xl">{g.icon}</span>
                <span className={`font-medium text-sm ${form.goal === g.value ? 'text-blue-700' : 'text-gray-700'}`}>{g.label}</span>
              </button>
            ))}
          </div>
        </div>

        {message && (
          <div className={`px-4 py-3 rounded-lg text-sm ${message.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
            {message}
          </div>
        )}

        <button type="submit" className="btn-primary w-full py-3" disabled={loading}>
          {loading ? '저장 중...' : '💾 프로필 저장'}
        </button>
      </form>

      <div className="card">
        <h2 className="font-semibold mb-3">계정 정보</h2>
        <div className="text-sm text-gray-600 space-y-1">
          <p>이메일: <span className="font-medium text-gray-800">{user?.email}</span></p>
        </div>
      </div>
    </div>
  );
}
