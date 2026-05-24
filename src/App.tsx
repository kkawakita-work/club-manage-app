import { useState, useEffect } from 'react';
import { AttendanceForm } from './components/AttendanceForm';
import { StripePayment } from './components/StripePayment';
import { PaymentSuccess } from './components/PaymentSuccess';

type Step = 'form' | 'payment' | 'success';

function App() {
  const [step, setStep] = useState<Step>('form');
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [memberName, setMemberName] = useState<string | null>(null);

  // 起動時にURLのクエリパラメータをチェック (決済完了後のリダイレクト復元)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('paymentId');
    const redirectStatus = params.get('redirect_status');

    // StripeのconfirmPaymentが完了してリダイレクトされて戻ってきた場合
    if (id && (redirectStatus === 'succeeded' || params.has('payment_intent'))) {
      setPaymentId(id);
      setStep('success');
    }
  }, []);

  const handleFormSuccess = (id: string, secret: string, name: string) => {
    setPaymentId(id);
    setClientSecret(secret);
    setMemberName(name);
    setStep('payment');
  };

  const handleReset = () => {
    // URLのクエリパラメータをクリアしてフォームへ戻る
    window.history.replaceState({}, document.title, window.location.pathname);
    setPaymentId(null);
    setClientSecret(null);
    setMemberName(null);
    setStep('form');
  };

  return (
    <div className="app-container">
      {step === 'form' && (
        <AttendanceForm onSuccess={handleFormSuccess} />
      )}

      {step === 'payment' && paymentId && clientSecret && (
        <StripePayment
          paymentId={paymentId}
          clientSecret={clientSecret}
          memberName={memberName || ''}
          onBackToForm={handleReset}
        />
      )}

      {step === 'success' && paymentId && (
        <PaymentSuccess
          paymentId={paymentId}
          onReset={handleReset}
        />
      )}
    </div>
  );
}

export default App;
