import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiKey,
  FiMail,
  FiRefreshCw,
  FiShield,
} from 'react-icons/fi';
import { api } from '../../utils/api';
import { isValidEmail, isValidSignupPassword, trimText } from '../../utils/validators';

function countdown(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

export default function ForgotPassword() {
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [timing, setTiming] = useState({ expires: 0, resend: 0 });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (step !== 'code' && step !== 'password') return undefined;
    const timer = window.setInterval(() => {
      setTiming((current) => ({
        expires: Math.max(0, current.expires - 1),
        resend: step === 'code' ? Math.max(0, current.resend - 1) : current.resend,
      }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  const requestCode = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setEmailError('');
    const normalizedEmail = trimText(email).toLowerCase();
    if (!isValidEmail(normalizedEmail)) {
      setEmailError('Enter a valid email address.');
      return;
    }

    setIsSending(true);
    try {
      const response = await api.requestPasswordReset(normalizedEmail);
      setEmail(normalizedEmail);
      setCode('');
      setResetToken('');
      setTiming({
        expires: response.expiresInSeconds,
        resend: response.resendAfterSeconds,
      });
      setNotice('Check your inbox for a one-time code. If you are new to CivicSolve, you can sign up.');
      setStep('code');
    } catch (requestError) {
      setError(requestError.message || 'Could not request a password reset code.');
    } finally {
      setIsSending(false);
    }
  };

  const resendCode = async () => {
    setError('');
    setNotice('');
    setIsResending(true);
    try {
      const response = await api.resendPasswordResetCode(email);
      setCode('');
      setResetToken('');
      setTiming({
        expires: response.expiresInSeconds,
        resend: response.resendAfterSeconds,
      });
      setNotice('Check your inbox for a one-time code. If you are new to CivicSolve, you can sign up.');
    } catch (requestError) {
      setError(requestError.message || 'Could not resend the password reset code.');
    } finally {
      setIsResending(false);
    }
  };

  const verifyCode = async (event) => {
    event.preventDefault();
    setError('');
    if (!/^\d{8}$/.test(code)) {
      setError('Enter the 8-digit code from your email.');
      return;
    }
    if (timing.expires === 0) {
      setError('This code has expired. Request a new code to continue.');
      return;
    }

    setIsVerifying(true);
    try {
      const response = await api.verifyPasswordResetCode(email, code);
      setResetToken(response.resetToken);
      setNotice('');
      setPassword('');
      setConfirmPassword('');
      setPasswordError('');
      setConfirmError('');
      setTiming({ expires: response.expiresInSeconds, resend: 0 });
      setStep('password');
    } catch (requestError) {
      setError(requestError.message || 'Could not verify the code.');
      if (requestError.message?.toLowerCase().includes('expired')) {
        setTiming((current) => ({ ...current, expires: 0 }));
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const completeReset = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (timing.expires === 0) {
      setError('This reset session has expired. Request a new code to continue.');
      return;
    }
    setPasswordError('');
    setConfirmError('');
    let valid = true;
    if (!isValidSignupPassword(password)) {
      setPasswordError('Use at least 8 characters, including a letter and a number, with no spaces.');
      valid = false;
    }
    if (password !== confirmPassword) {
      setConfirmError('Passwords do not match.');
      valid = false;
    }
    if (!valid) return;

    setIsSaving(true);
    try {
      await api.completePasswordReset(email, resetToken, password);
      setPassword('');
      setConfirmPassword('');
      setResetToken('');
      setStep('done');
    } catch (requestError) {
      const message = requestError.message || 'Could not change your password.';
      setError(message);
      if (message.toLowerCase().includes('reset session')) {
        setResetToken('');
        setCode('');
        setTiming((current) => ({ ...current, expires: 0 }));
        setStep('code');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const restart = () => {
    setStep('email');
    setCode('');
    setResetToken('');
    setPassword('');
    setConfirmPassword('');
    setError('');
    setNotice('');
    setTiming({ expires: 0, resend: 0 });
  };

  return (
    <main className="flex min-h-[80vh] flex-col items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8" aria-labelledby="reset-title">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
            {step === 'done' ? <FiCheckCircle className="h-6 w-6" /> : <FiKey className="h-6 w-6" />}
          </div>
          <h1 id="reset-title" className="text-2xl font-extrabold text-slate-900">
            {step === 'done' ? 'Password changed' : 'Reset your password'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {step === 'email' && 'Enter the email address linked to your CivicSolve account.'}
            {step === 'code' && 'Verify the one-time code sent to your email.'}
            {step === 'password' && 'Choose a new password for your account.'}
            {step === 'done' && 'Your new password is ready to use.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800" role="alert">
            {error}
          </div>
        )}
        {notice && step !== 'code' && (
          <div className="mb-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800" role="status">
            {notice}
          </div>
        )}

        {step === 'email' && (
          <form onSubmit={requestCode} noValidate className="space-y-4">
            <div>
              <label htmlFor="reset-email" className="mb-1 block text-sm font-semibold text-slate-700">
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailError('');
                  setError('');
                }}
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? 'reset-email-error' : 'reset-email-help'}
                placeholder="you@example.com"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#2563EB] ${
                  emailError ? 'border-red-300 bg-red-50/40' : 'border-slate-300'
                }`}
              />
              {emailError ? (
                <p id="reset-email-error" className="mt-1 text-xs text-red-700">{emailError}</p>
              ) : (
                <p id="reset-email-help" className="mt-1 text-xs text-slate-500">
                  If the address belongs to an account, we&apos;ll email a verification code.
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={isSending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FiMail aria-hidden="true" className="h-4 w-4" />
              {isSending ? 'Sending...' : 'Send verification code'}
            </button>
          </form>
        )}

        {step === 'code' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-sm leading-5 text-slate-700">
              Check your inbox for a one-time code. If no code arrives, confirm the address or try again later. New to CivicSolve?{' '}
              <Link to="/signup" className="font-semibold text-[#2563EB] hover:underline">
                Sign up
              </Link>
            </div>
            <form onSubmit={verifyCode} noValidate className="space-y-4">
              <div>
                <label htmlFor="reset-code" className="mb-1 block text-sm font-semibold text-slate-700">
                  8-digit verification code
                </label>
                <input
                  id="reset-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{8}"
                  maxLength={8}
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value.replace(/\D/g, '').slice(0, 8));
                    setError('');
                  }}
                  aria-describedby="reset-code-status"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-center font-mono text-lg tracking-[0.4em] outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
              <p id="reset-code-status" className={`text-xs ${timing.expires ? 'text-slate-500' : 'font-medium text-red-700'}`} role="status" aria-live="polite">
                {timing.expires
                  ? `Code expires in ${countdown(timing.expires)}.`
                  : 'Code expired. Request a new code to continue.'}
              </p>
              <button
                type="submit"
                disabled={isVerifying || timing.expires === 0}
                className="w-full rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isVerifying ? 'Verifying...' : 'Verify code'}
              </button>
            </form>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-sm">
              <button
                type="button"
                onClick={resendCode}
                disabled={isResending || timing.resend > 0}
                className="inline-flex min-h-9 items-center gap-2 font-semibold text-[#2563EB] hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
              >
                <FiRefreshCw aria-hidden="true" className="h-4 w-4" />
                {isResending
                  ? 'Sending...'
                  : timing.resend > 0
                  ? `Resend in ${countdown(timing.resend)}`
                  : 'Resend code'}
              </button>
              <button type="button" onClick={restart} className="font-medium text-slate-600 hover:text-slate-900">
                Change email
              </button>
            </div>
          </div>
        )}

        {step === 'password' && (
          <form onSubmit={completeReset} noValidate className="space-y-4">
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-sm text-slate-700">
              The code is verified for <strong className="break-all">{email}</strong>. This reset session is temporary and can only be used once.
            </div>
            <p className={`text-xs ${timing.expires ? 'text-slate-500' : 'font-medium text-red-700'}`} role="status" aria-live="polite">
              {timing.expires
                ? `Reset session expires in ${countdown(timing.expires)}.`
                : 'Reset session expired. Request a new verification code.'}
            </p>
            <div>
              <label htmlFor="reset-password" className="mb-1 block text-sm font-semibold text-slate-700">
                New password
              </label>
              <div className="relative">
                <input
                  id="reset-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  maxLength={128}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setPasswordError('');
                  }}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? 'reset-password-error' : 'reset-password-help'}
                  className={`w-full rounded-xl border py-2.5 pl-3.5 pr-10 text-sm outline-none focus:ring-2 focus:ring-[#2563EB] ${
                    passwordError ? 'border-red-300 bg-red-50/40' : 'border-slate-300'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide new password' : 'Show new password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                >
                  {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                </button>
              </div>
              {passwordError ? (
                <p id="reset-password-error" className="mt-1 text-xs text-red-700">{passwordError}</p>
              ) : (
                <p id="reset-password-help" className="mt-1 text-xs text-slate-500">
                  At least 8 characters, with a letter and a number; no spaces.
                </p>
              )}
            </div>
            <div>
              <label htmlFor="reset-confirm-password" className="mb-1 block text-sm font-semibold text-slate-700">
                Confirm new password
              </label>
              <div className="relative">
                <input
                  id="reset-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  maxLength={128}
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    setConfirmError('');
                  }}
                  aria-invalid={Boolean(confirmError)}
                  aria-describedby={confirmError ? 'reset-confirm-error' : undefined}
                  className={`w-full rounded-xl border py-2.5 pl-3.5 pr-10 text-sm outline-none focus:ring-2 focus:ring-[#2563EB] ${
                    confirmError ? 'border-red-300 bg-red-50/40' : 'border-slate-300'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((visible) => !visible)}
                  aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                >
                  {showConfirmPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                </button>
              </div>
              {confirmError && <p id="reset-confirm-error" className="mt-1 text-xs text-red-700">{confirmError}</p>}
            </div>
            <button
              type="submit"
              disabled={isSaving || timing.expires === 0}
              className="w-full rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? 'Changing password...' : 'Change password'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="space-y-4 text-center">
            <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800" role="status">
              Your password was changed successfully. You can now sign in with the new password.
            </div>
            <Link
              to="/login"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <FiShield aria-hidden="true" className="h-4 w-4" />
              Return to sign in
            </Link>
          </div>
        )}

        {step !== 'done' && (
          <p className="mt-5 text-center text-sm text-slate-600">
            <Link to="/login" className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline">
              <FiArrowLeft aria-hidden="true" className="h-4 w-4" />
              Back to sign in
            </Link>
          </p>
        )}
      </section>
    </main>
  );
}
