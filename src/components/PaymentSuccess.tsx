import React, { useEffect, useState } from 'react';

interface PaymentSuccessProps {
  paymentId: string;
  onReset: () => void;
}

interface PaymentDetails {
  id: string;
  amount: number;
  memberName: string;
  status: string;
  createdAt?: string;
}

export const PaymentSuccess: React.FC<PaymentSuccessProps> = ({ paymentId, onReset }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [payment, setPayment] = useState<PaymentDetails | null>(null);

  useEffect(() => {
    const fetchPaymentStatus = async () => {
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'https://shukin-api.kkawakitawork.workers.dev';
      
      try {
        const response = await fetch(`${apiBaseUrl}/v1/payments/${paymentId}`);
        if (!response.ok) {
          throw new Error('決済情報の取得に失敗しました。');
        }
        
        const data = await response.json();
        setPayment(data);
      } catch (err: any) {
        setError(err.message || '決済結果の確認中にエラーが発生しました。');
      } finally {
        setLoading(false);
      }
    };

    if (paymentId) {
      fetchPaymentStatus();
    }
  }, [paymentId]);

  return (
    <div className="glass-card animate-slide-in">
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', padding: '2rem 0' }}>
          <div className="spinner" style={{ width: '48px', height: '48px', borderWidth: '4px' }}></div>
          <p style={{ color: 'var(--text-muted)' }}>決済情報を確認中...</p>
        </div>
      ) : error ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h1>⚠️ 確認エラー</h1>
          <div className="error-message">
            {error}
          </div>
          <p className="subtitle" style={{ textAlign: 'center' }}>
            決済完了のリダイレクトは通りましたが、バックエンド側での反映に時間がかかっている可能性があります。しばらく経ってからご確認ください。
          </p>
          <button className="btn btn-primary" onClick={onReset}>
            ホームに戻る
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="success-icon-container">
            <div className="success-ring">
              ✓
            </div>
          </div>

          <div>
            <h1>お支払い完了！</h1>
            <p className="subtitle" style={{ color: 'var(--success-color)', fontWeight: 600 }}>
              練習代の支払いが無事に完了しました。
            </p>
          </div>

          <div className="receipt">
            <div className="receipt-row">
              <span className="receipt-label">決済ID</span>
              <span className="receipt-value" style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                {payment?.id}
              </span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">お名前</span>
              <span className="receipt-value">{payment?.memberName}</span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">金額</span>
              <span className="receipt-value" style={{ color: '#ec4899', fontWeight: 700 }}>
                {payment?.amount} 円
              </span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">ステータス</span>
              <span className="receipt-value" style={{ 
                color: payment?.status === 'SUCCESS' ? 'var(--success-color)' : '#eab308',
                fontWeight: 600
              }}>
                {payment?.status === 'SUCCESS' ? '完了 (SUCCESS)' : payment?.status}
              </span>
            </div>
          </div>

          <p className="subtitle" style={{ fontSize: '0.85rem', margin: '0.5rem 0' }}>
            🏐 練習を楽しんでください！お疲れ様でした。
          </p>

          <button className="btn btn-primary" onClick={onReset}>
            もう一度出席登録する
          </button>
        </div>
      )}
    </div>
  );
};
