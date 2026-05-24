import React, { useState } from 'react';

interface AttendanceFormProps {
  onSuccess: (paymentId: string, clientSecret: string, memberName: string) => void;
}

export const AttendanceForm: React.FC<AttendanceFormProps> = ({ onSuccess }) => {
  const [memberName, setMemberName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim()) return;

    setLoading(true);
    setError(null);

    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'https://shukin-api.kkawakitawork.workers.dev';

    try {
      const response = await fetch(`${apiBaseUrl}/v1/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: 100, // 練習代100円固定
          memberName: memberName.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error('出席登録に失敗しました。時間をおいて再度お試しください。');
      }

      const data = await response.json();
      
      if (data.id && data.clientSecret) {
        onSuccess(data.id, data.clientSecret, memberName.trim());
      } else {
        throw new Error('APIから決済情報が返却されませんでした。');
      }
    } catch (err: any) {
      setError(err.message || '通信エラーが発生しました。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card animate-slide-in">
      <div>
        <h1>🏐 練習出席・支払フォーム</h1>
        <p className="subtitle">出席登録をして練習代（100円）をお支払いください</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="input-group">
          <label htmlFor="memberName" className="input-label">お名前（メンバー名）</label>
          <input
            id="memberName"
            type="text"
            className="premium-input"
            placeholder="例：山田 太郎"
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            disabled={loading}
            required
            autoComplete="name"
          />
        </div>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || !memberName.trim()}
        >
          {loading ? (
            <>
              <div className="spinner"></div>
              出席登録中...
            </>
          ) : (
            '練習に参加して支払う (100円)'
          )}
        </button>
      </form>
    </div>
  );
};
