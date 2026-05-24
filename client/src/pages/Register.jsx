import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const goalOptions = [
  { value: 'weight_loss', label: '체중 감량', icon: '🔥' },
  { value: 'muscle_gain', label: '근력 강화', icon: '💪' },
  { value: 'flexibility', label: '유연성 향상', icon: '🧘' },
  { value: 'endurance', label: '지구력 향상', icon: '🏃' },
];

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    email: '', password: '', name: '',
    age: '', gender: '', weight: '', height: '', goal: 'weight_loss',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      login(res.data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || '회원가입에 실패했습니다');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">💪</div>
          <h1 className="text-2xl font-bold text-blue-600">FitTrack 회원가입</h1>
          <div className="flex justify-center gap-2 mt-3">
            {[1, 2].map((s) => (
              <div
                key={s}
                className={`h-2 w-12 rounded-full transition-colors ${s <= step ? 'bg-blue-600' : 'bg-gray-200'}`}
              />
            ))}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="label">이름</label>
              <input className="input" placeholder="이름" value={form.name} onChange={(e) => update('name', e.target.value)} required />
            </div>
            <div>
              <label className="label">이메일</label>
              <input type="email" className="input" placeholder="이메일" value={form.email} onChange={(e) => update('email', e.target.value)} required />
            </div>
            <div>
              <label className="label">비밀번호</label>
              <input type="password" className="input" placeholder="비밀번호 (6자 이상)" value={form.password} onChange={(e) => update('password', e.target.value)} required />
            </div>
            <button
              type="button"
              className="btn-primary w-full py-3"
              onClick={() => {
                if (!form.name || !form.email || !form.password) {
                  setError('모든 항목을 입력해주세요');
                  return;
                }
                setError('');
                setStep(2);
              }}
            >
              다음 단계
            </button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label">나이</label>
                <input type="number" className="input" placeholder="나이" value={form.age} onChange={(e) => update('age', e.target.value)} />
              </div>
              <div>
                <label className="label">체중 (kg)</label>
                <input type="number" step="0.1" className="input" placeholder="kg" value={form.weight} onChange={(e) => update('weight', e.target.value)} />
              </div>
              <div>
                <label className="label">키 (cm)</label>
                <input type="number" className="input" placeholder="cm" value={form.height} onChange={(e) => update('height', e.target.value)} />
              </div>
            </div>

            <div>
              <label className="label">성별</label>
              <div className="flex gap-3">
                {[{ value: 'male', label: '남성' }, { value: 'female', label: '여성' }, { value: 'other', label: '기타' }].map((g) => (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => update('gender', g.value)}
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
              <div className="grid grid-cols-2 gap-2">
                {goalOptions.map((g) => (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => update('goal', g.value)}
                    className={`flex items-center gap-2 p-3 rounded-lg border text-sm font-medium transition-colors ${
                      form.goal === g.value ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span>{g.icon}</span>
                    <span>{g.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button type="button" className="btn-secondary flex-1 py-3" onClick={() => setStep(1)}>
                이전
              </button>
              <button type="submit" className="btn-primary flex-1 py-3" disabled={loading}>
                {loading ? '가입 중...' : '가입 완료'}
              </button>
            </div>
          </form>
        )}

        <p className="text-center text-sm text-gray-500 mt-4">
          이미 계정이 있으신가요?{' '}
          <Link to="/login" className="text-blue-600 font-medium hover:underline">로그인</Link>
        </p>
      </div>
    </div>
  );
}
