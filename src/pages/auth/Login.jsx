import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { FiEye, FiEyeOff, FiLogIn, FiRotateCcw } from 'react-icons/fi';
import { ROLE_LABELS, ROLES } from '../../data/constants';
import { useAuth, getRoleHomePath } from '../../context/AuthContext';
import { isValidEmail } from '../../utils/validators';
import { useToast } from '../../components/Toast';

const SAMPLE_CARDS = [
  { role: ROLES.CITIZEN, email: 'citizen1@test.com', pass: 'Test1234', label: 'Citizen' },
  { role: ROLES.STUDENT, email: 'civil@test.com', pass: 'Test1234', label: 'Student (Civil)' },
  { role: ROLES.INDUSTRY, email: 'industry1@test.com', pass: 'Test1234', label: 'Industry 1' },
  { role: ROLES.ADMIN, email: 'admin@civicsolve.com', pass: 'admin123', label: 'Admin' },
];

export default function Login() {
  const { login, handleResetDemo } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, touchedFields, isValid, isSubmitting },
  } = useForm({
    mode: 'all',
    defaultValues: {
      email: '',
      password: '',
      role: ROLES.CITIZEN,
    },
  });

  const onSubmit = (data) => {
    setAuthError('');
    const result = login(data.email, data.password, data.role);
    if (!result.ok) {
      setAuthError(result.error || 'Invalid credentials');
      return;
    }
    showToast(`Welcome back, ${result.user.name}!`, 'success');
    navigate(getRoleHomePath(result.user.role), { replace: true });
  };

  const fillSampleAccount = (sample) => {
    setAuthError('');
    setValue('email', sample.email, { shouldValidate: true, shouldTouch: true });
    setValue('password', sample.pass, { shouldValidate: true, shouldTouch: true });
    setValue('role', sample.role, { shouldValidate: true, shouldTouch: true });
  };

  const onResetDemo = () => {
    const res = handleResetDemo();
    if (res.ok) {
      showToast('Demo accounts and data reset successfully', 'success');
    } else {
      showToast(res.error || 'Reset failed', 'error');
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-extrabold text-slate-900">Sign in to CivicSolve</h1>
          <p className="mt-1 text-sm text-slate-600">Select your role and enter your credentials</p>
        </div>

        {authError && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 font-medium"
          >
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {/* Role */}
          <div>
            <label htmlFor="login-role" className="block text-sm font-semibold text-slate-700 mb-1">
              Role <span className="text-red-500">*</span>
            </label>
            <select
              id="login-role"
              {...register('role', { required: 'Please select a role' })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {Object.values(ROLES).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
            {touchedFields.role && errors.role && (
              <p className="mt-1 text-xs text-red-600">{errors.role.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700 mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register('email', {
                required: 'Email is required',
                validate: (val) => isValidEmail(val) || 'Enter a valid email address',
              })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {touchedFields.email && errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700 mb-1">
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Minimum 8 characters"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Password must be at least 8 characters' },
                })}
                className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
              >
                {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>
            {touchedFields.password && errors.password && (
              <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <FiLogIn className="w-4 h-4" />
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-semibold text-[#2563EB] hover:underline">
            Sign Up
          </Link>
        </p>
      </div>

      {/* Demo Sample Accounts */}
      <div className="w-full max-w-md mt-6 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Sample Accounts (Demo Only)</h2>
            <p className="text-xs text-slate-500">Click any card to auto-fill credentials</p>
          </div>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 text-slate-700 hover:bg-slate-50"
          >
            <FiRotateCcw className="w-3.5 h-3.5" />
            Reset demo data
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {SAMPLE_CARDS.map((s) => (
            <button
              key={s.email}
              type="button"
              onClick={() => fillSampleAccount(s)}
              className="text-left p-2.5 rounded-xl border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/50 transition-colors"
            >
              <p className="text-xs font-bold text-slate-800">{s.label}</p>
              <p className="text-[11px] text-slate-600 truncate">{s.email}</p>
              <p className="text-[11px] font-mono text-slate-400">{s.pass}</p>
            </button>
          ))}
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
          <p>
            <strong>Citizens:</strong> citizen1@test.com – citizen10@test.com (Test1234)
          </p>
          <p>
            <strong>Students:</strong> civil@test.com, civil2@test.com, cse@test.com, cse2@test.com,
            ece@test.com, ece2@test.com, eee@test.com, mech@test.com, mech2@test.com, it@test.com
            (Test1234)
          </p>
          <p>
            <strong>Industries:</strong> industry1@test.com – industry10@test.com (Test1234)
          </p>
        </div>
      </div>
    </div>
  );
}
