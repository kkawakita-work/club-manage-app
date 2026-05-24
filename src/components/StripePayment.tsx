import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';

// 環境変数から Stripe の公開可能キーを取得
const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';

// キーが正しく設定されているかチェック
const stripePromise = stripePublishableKey 
  ? loadStripe(stripePublishableKey) 
  : Promise.reject(new Error('Stripe Publishable Key is not configured. Please check your .env file.'));

interface StripePaymentFormProps {
  paymentId: string;
  memberName: string;
}

const StripePaymentForm: React.FC<StripePaymentFormProps> = ({ paymentId, memberName }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      // Stripeがまだロードされていない場合は処理をスキップ
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // フォームのバリデーションを実行
      const { error: submitError } = await elements.submit();
      if (submitError) {
        throw new Error(submitError.message);
      }

      // Stripeの決済確認を実行（スマホであればPayPayアプリが自動的に起動します）
      const { error: confirmError } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          // 決済完了後のリダイレクト先。クエリにpaymentIdを含めて状態3(完了画面)を復元できるようにする
          return_url: `${window.location.origin}/?paymentId=${paymentId}`,
        },
      });

      // リダイレクトが成功した場合はこのコードは実行されません。
      // エラーが発生した場合のみここに到達します。
      if (confirmError) {
        throw new Error(confirmError.message);
      }
    } catch (err: any) {
      setError(err.message || '決済処理中にエラーが発生しました。');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem' }}>💳 お支払い手続き</h1>
        <p className="subtitle">出席者: {memberName} さん / 練習代: 100円</p>
      </div>

      <div className="stripe-element-container">
        {/* Stripeが提供する高度なUIコンポーネント。PayPay等の支払い方法が自動的に提示されます */}
        <PaymentElement 
          options={{
            layout: 'tabs',
            defaultValues: {
              // PayPayをデフォルトの支払い方法として推奨表示するため（PayPayが有効な場合）
              paymentMethodOrder: ['paypay', 'card'],
            }
          }} 
        />
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      <button
        type="submit"
        className="btn btn-paypay"
        disabled={loading || !stripe || !elements}
      >
        {loading ? (
          <>
            <div className="spinner"></div>
            PayPayで支払い中...
          </>
        ) : (
          'PayPay / カードで支払う'
        )}
      </button>
    </form>
  );
};

interface StripePaymentProps {
  paymentId: string;
  clientSecret: string;
  memberName: string;
  onBackToForm: () => void;
}

export const StripePayment: React.FC<StripePaymentProps> = ({
  paymentId,
  clientSecret,
  memberName,
  onBackToForm,
}) => {
  if (!stripePublishableKey) {
    return (
      <div className="glass-card animate-slide-in">
        <h1>⚠️ 環境設定エラー</h1>
        <p className="subtitle">Stripeの公開可能キーが設定されていません。</p>
        <div className="error-message" style={{ textAlign: 'left', wordBreak: 'break-all' }}>
          プロジェクトのルートにある <strong>.env</strong> ファイルを開き、
          <code>VITE_STRIPE_PUBLISHABLE_KEY</code> にご自身の公開可能キー（<code>pk_test_...</code>）を設定してください。
        </div>
        <button className="btn btn-primary" onClick={onBackToForm}>
          戻る
        </button>
      </div>
    );
  }

  // Elementの全体的な外見（テーマ）をプレミアムなダークテーマにカスタマイズ
  const appearance = {
    theme: 'night' as const,
    variables: {
      colorPrimary: '#a855f7',
      colorBackground: '#1e293b',
      colorText: '#ffffff',
      colorDanger: '#ef4444',
      fontFamily: 'Outfit, sans-serif',
      borderRadius: '14px',
    },
  };

  return (
    <div className="glass-card animate-slide-in">
      <Elements stripe={stripePromise} options={{ clientSecret, appearance }}>
        <StripePaymentForm paymentId={paymentId} memberName={memberName} />
      </Elements>
      
      <button 
        className="btn" 
        onClick={onBackToForm} 
        style={{ 
          background: 'transparent', 
          border: '1px solid var(--glass-border)',
          color: 'var(--text-muted)',
          padding: '0.75rem'
        }}
      >
        キャンセルして戻る
      </button>
    </div>
  );
};
