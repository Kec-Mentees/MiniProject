import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { FiEye, FiEyeOff, FiUserPlus } from 'react-icons/fi';
import { DEPARTMENTS, PROBLEM_CATEGORIES, ROLES } from '../../data/constants';
import { getRoleHomePath, useAuth } from '../../context/AuthContext';
import {
  isValidEmail,
  isValidName,
  isValidPhone,
  isValidSignupPassword,
  trimText,
} from '../../utils/validators';
import { useToast } from '../../components/Toast';
import { api } from '../../utils/api';

const OTHER_COLLEGE = '__other__';
const SIGNUP_ROLES = [
  { value: ROLES.CITIZEN, label: 'Citizen (Report civic problems)' },
  { value: ROLES.STUDENT, label: 'Student (Solve problems & upload projects)' },
  { value: ROLES.INDUSTRY, label: 'Industry (Advise & collaborate with students)' },
];

export default function Signup() {
  const { signup, resendSignupOtp, verifySignupOtp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState('');
  const [collegeOptions, setCollegeOptions] = useState([]);
  const [collegeListError, setCollegeListError] = useState('');
  const [collegeListLoading, setCollegeListLoading] = useState(true);
  const [otpRequested, setOtpRequested] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpTiming, setOtpTiming] = useState({ expires: 0, resend: 0 });
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    let active = true;
    api.listColleges()
      .then((options) => {
        if (active) setCollegeOptions(options);
      })
      .catch((err) => {
        if (active) setCollegeListError(err.message || 'Could not load the college list');
      })
      .finally(() => {
        if (active) setCollegeListLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!otpRequested) return undefined;
    const timer = window.setInterval(() => {
      setOtpTiming((current) => ({
        expires: Math.max(0, current.expires - 1),
        resend: Math.max(0, current.resend - 1),
      }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpRequested]);

  const {
    register,
    control,
    watch,
    handleSubmit,
    formState: { errors, touchedFields, isSubmitted, isSubmitting },
  } = useForm({
    mode: 'all',
    defaultValues: {
      role: ROLES.CITIZEN,
      name: '',
      email: '',
      phone: '',
      department: '',
      college: '',
      requestedCollegeName: '',
      requestedCollegeEmail: '',
      companyName: '',
      industryFields: [],
      password: '',
      confirmPassword: '',
      terms: false,
    },
  });

  const selectedRole = watch('role');
  const selectedCollege = watch('college');
  const selectedCollegeOption = collegeOptions.find((option) => option.name === selectedCollege);
  const passwordValue = watch('password');
  const fieldHasError = (field) => touchedFields[field] || isSubmitted;

  const onSubmit = async (data) => {
    setServerError('');
    const result = await signup(data);
    if (!result.ok) {
      setServerError(result.error || 'Could not create account');
      return;
    }
    setPendingEmail(trimText(data.email).toLowerCase());
    setOtpTiming({
      expires: result.verification.expiresInSeconds,
      resend: result.verification.resendAfterSeconds,
    });
    setOtpCode('');
    setOtpError('');
    setOtpRequested(true);
    showToast('Verification code sent to your email address.', 'success');
  };

  const onVerifyOtp = async (event) => {
    event.preventDefault();
    setServerError('');
    setOtpError('');
    if (!/^\d{8}$/.test(otpCode)) {
      setOtpError('Enter the 8-digit verification code.');
      return;
    }

    setIsVerifying(true);
    const result = await verifySignupOtp(pendingEmail, otpCode);
    setIsVerifying(false);
    if (!result.ok) {
      setOtpError(result.error || 'Could not verify signup code.');
      return;
    }

    showToast(
      result.user.collegeVerificationStatus === 'pending'
        ? 'Email verified. Your college details are awaiting admin review; you can use your student account meanwhile.'
        : 'Email verified and account created successfully!',
      'success'
    );
    navigate(getRoleHomePath(result.user.role), { replace: true });
  };

  const onResendOtp = async () => {
    setIsResending(true);
    setServerError('');
    setOtpError('');
    const result = await resendSignupOtp(pendingEmail);
    setIsResending(false);
    if (!result.ok) {
      setOtpError(result.error || 'Could not resend verification code.');
      return;
    }
    setOtpCode('');
    setOtpTiming({
      expires: result.verification.expiresInSeconds,
      resend: result.verification.resendAfterSeconds,
    });
    showToast('A new verification code was sent.', 'success');
  };

  const editSignupDetails = () => {
    setOtpRequested(false);
    setOtpCode('');
    setOtpError('');
    setServerError('');
  };

  const nameField = (
    <div>
      <label htmlFor="signup-name" className="block text-sm font-semibold text-slate-700 mb-1">
        Full Name <span className="text-red-500">*</span>
      </label>
      <input
        id="signup-name"
        type="text"
        placeholder="e.g. Ananya Rao"
        {...register('name', {
          validate: (val) => {
            const trimmed = trimText(val);
            if (!trimmed) return 'Name is required.';
            if (!isValidName(trimmed)) {
              return 'Name must be 3–50 characters (letters, spaces, and dots only)';
            }
            return true;
          },
        })}
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
      />
      {fieldHasError('name') && errors.name && (
        <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
      )}
    </div>
  );

  const collegeField = (
    <div>
      <label htmlFor="signup-college" className="block text-sm font-semibold text-slate-700 mb-1">
        College <span className="text-red-500">*</span>
      </label>
      <select
        id="signup-college"
        {...register('college', {
          validate: (value) =>
            selectedRole !== ROLES.STUDENT || Boolean(value) || 'Please select your college',
          deps: 'email',
        })}
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
      >
        <option value="">
          {collegeListLoading ? 'Loading colleges...' : 'Select college'}
        </option>
        {collegeOptions.map((option) => (
          <option key={option.name} value={option.name}>{option.name}</option>
        ))}
        <option value={OTHER_COLLEGE}>Can&apos;t find your college?</option>
      </select>
      {fieldHasError('college') && errors.college && (
        <p className="mt-1 text-xs text-red-600">{errors.college.message}</p>
      )}
      {collegeListError && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          College list unavailable: {collegeListError}
        </p>
      )}
      {selectedCollegeOption && (
        <p className="mt-2 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800">
          Use an email ending in{' '}
          <strong>
            {selectedCollegeOption.emailDomains.map((domain) => `@${domain}`).join(' or ')}
          </strong>{' '}
          for {selectedCollegeOption.name}.
        </p>
      )}
    </div>
  );

  const departmentField = (
    <div>
      <label htmlFor="signup-dept" className="block text-sm font-semibold text-slate-700 mb-1">
        Department <span className="text-red-500">*</span>
      </label>
      <select
        id="signup-dept"
        {...register('department', {
          validate: (val) =>
            selectedRole !== ROLES.STUDENT || Boolean(val) || 'Department is required',
        })}
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
      >
        <option value="">Select department</option>
        {DEPARTMENTS.map((dept) => (
          <option key={dept} value={dept}>
            {dept}
          </option>
        ))}
      </select>
      {fieldHasError('department') && errors.department && (
        <p className="mt-1 text-xs text-red-600">{errors.department.message}</p>
      )}
    </div>
  );

  const collegeRequestFields = selectedCollege === OTHER_COLLEGE && (
    <>
      <div>
        <label htmlFor="signup-college-name" className="block text-sm font-semibold text-slate-700 mb-1">
          College Name <span className="text-red-500">*</span>
        </label>
        <input
          id="signup-college-name"
          type="text"
          maxLength={120}
          {...register('requestedCollegeName', {
            validate: (value) => {
              if (selectedCollege !== OTHER_COLLEGE) return true;
              const clean = trimText(value);
              if (!clean) return 'College name is required';
              return (clean.length >= 2 && clean.length <= 120) ||
                'College name must be between 2 and 120 characters';
            },
          })}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        />
        {fieldHasError('requestedCollegeName') && errors.requestedCollegeName && (
          <p className="mt-1 text-xs text-red-600">{errors.requestedCollegeName.message}</p>
        )}
      </div>
      <div>
        <label htmlFor="signup-college-email" className="block text-sm font-semibold text-slate-700 mb-1">
          College Email Address <span className="text-red-500">*</span>
        </label>
        <input
          id="signup-college-email"
          type="email"
          maxLength={254}
          autoComplete="email"
          {...register('requestedCollegeEmail', {
            validate: (value) => {
              if (selectedCollege !== OTHER_COLLEGE) return true;
              const clean = trimText(value);
              if (!clean) return 'College email is required';
              return isValidEmail(clean) || 'Enter a valid college email';
            },
          })}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        />
        {fieldHasError('requestedCollegeEmail') && errors.requestedCollegeEmail && (
          <p className="mt-1 text-xs text-red-600">{errors.requestedCollegeEmail.message}</p>
        )}
      </div>
      <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
        Your college details will be reviewed by an administrator. Your student account remains
        usable while you wait; submitting these details does not verify your college.
      </p>
    </>
  );

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-extrabold text-slate-900">Create your CivicSolve account</h1>
          <p className="mt-1 text-sm text-slate-600">
            Join as a Citizen, Student, or Industry partner
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 font-medium"
          >
            {serverError}
          </div>
        )}

        {!otpRequested ? (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {/* Role */}
          <div>
            <label htmlFor="signup-role" className="block text-sm font-semibold text-slate-700 mb-1">
              Account Role <span className="text-red-500">*</span>
            </label>
            <select
              id="signup-role"
              {...register('role', { required: 'Role is required' })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {SIGNUP_ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            {fieldHasError('role') && errors.role && (
              <p className="mt-1 text-xs text-red-600">{errors.role.message}</p>
            )}
          </div>

          {nameField}

          {selectedRole === ROLES.STUDENT && collegeField}
          {selectedRole === ROLES.STUDENT && departmentField}

          {/* Phone */}
          <div>
            <label htmlFor="signup-phone" className="block text-sm font-semibold text-slate-700 mb-1">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              id="signup-phone"
              type="tel"
              maxLength={10}
              placeholder="10-digit mobile number (starts with 6–9)"
              {...register('phone', {
                validate: (val) => {
                  const clean = trimText(val);
                  if (!clean) return 'Phone number is required';
                  if (!isValidPhone(clean)) {
                    return 'Phone must be 10 digits starting with 6, 7, 8, or 9';
                  }
                  return true;
                },
              })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {fieldHasError('phone') && errors.phone && (
              <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="signup-email" className="block text-sm font-semibold text-slate-700 mb-1">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              id="signup-email"
              type="email"
              placeholder="you@example.com"
              {...register('email', {
                validate: (val) => {
                  const clean = trimText(val).toLowerCase();
                  if (!clean) return 'Email is required';
                  if (!isValidEmail(clean)) return 'Enter a valid email address.';
                  if (
                    selectedRole === ROLES.STUDENT &&
                    selectedCollege &&
                    selectedCollege !== OTHER_COLLEGE &&
                    (!selectedCollegeOption ||
                      !selectedCollegeOption.emailDomains.some((domain) =>
                        clean.endsWith(`@${domain.toLowerCase()}`)
                      ))
                  ) {
                    const domains = selectedCollegeOption?.emailDomains
                      .map((domain) => `@${domain}`)
                      .join(' or ');
                    return domains
                      ? `Use an email ending in ${domains}`
                      : 'Select a college from the current list';
                  }
                  return true;
                },
              })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {fieldHasError('email') && errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>

          {selectedRole === ROLES.STUDENT && collegeRequestFields}

          {/* Industry Fields */}
          {selectedRole === ROLES.INDUSTRY && (
            <>
              <div>
                <label
                  htmlFor="signup-company"
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  Company Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="signup-company"
                  type="text"
                  placeholder="e.g. AquaPure Enviro Tech"
                  {...register('companyName', {
                    validate: (val) => {
                      if (selectedRole !== ROLES.INDUSTRY) return true;
                      const trimmed = trimText(val);
                      if (!trimmed) return 'Company name is required';
                      if (trimmed.length < 3) return 'Company name must be at least 3 characters';
                      return true;
                    },
                  })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                {fieldHasError('companyName') && errors.companyName && (
                  <p className="mt-1 text-xs text-red-600">{errors.companyName.message}</p>
                )}
              </div>

              <div>
                <span className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Industry Fields <span className="text-red-500">*</span>{' '}
                  <span className="font-normal text-xs text-slate-500">(Select at least one)</span>
                </span>
                <Controller
                  name="industryFields"
                  control={control}
                  rules={{
                    validate: (val) => {
                      if (selectedRole !== ROLES.INDUSTRY) return true;
                      return (Array.isArray(val) && val.length > 0) || 'Select at least one industry field';
                    },
                  }}
                  render={({ field }) => {
                    const toggleField = (cat) => {
                      const current = field.value || [];
                      const next = current.includes(cat)
                        ? current.filter((c) => c !== cat)
                        : [...current, cat];
                      field.onChange(next);
                      field.onBlur();
                    };
                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50">
                        {PROBLEM_CATEGORIES.map((cat) => {
                          const checked = (field.value || []).includes(cat);
                          return (
                            <label
                              key={cat}
                              className={`flex items-center gap-2 p-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-blue-50 border-blue-300 text-[#2563EB]'
                                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleField(cat)}
                                className="rounded text-[#2563EB] focus:ring-[#2563EB]"
                              />
                              <span>{cat}</span>
                            </label>
                          );
                        })}
                      </div>
                    );
                  }}
                />
                {fieldHasError('industryFields') && errors.industryFields && (
                  <p className="mt-1 text-xs text-red-600">{errors.industryFields.message}</p>
                )}
              </div>
            </>
          )}

          {/* Password */}
          <div>
            <label htmlFor="signup-password" className="block text-sm font-semibold text-slate-700 mb-1">
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPass ? 'text' : 'password'}
                placeholder="Min 8 chars, 1 letter + 1 number, no spaces"
                {...register('password', {
                  validate: (val) => {
                    if (!val) return 'Password is required';
                    if (!isValidSignupPassword(val)) {
                      return 'Min 8 characters with at least 1 letter, 1 number, and no spaces';
                    }
                    return true;
                  },
                })}
                className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
              >
                {showPass ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>
            {fieldHasError('password') && errors.password && (
              <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label htmlFor="signup-confirm" className="block text-sm font-semibold text-slate-700 mb-1">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="signup-confirm"
                type={showConfirm ? 'text' : 'password'}
                placeholder="Re-enter your password"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (val) => val === passwordValue || 'Passwords do not match',
                })}
                className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((p) => !p)}
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
              >
                {showConfirm ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>
            {fieldHasError('confirmPassword') && errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>
            )}
          </div>

          {/* Terms */}
          <div>
            <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                {...register('terms', {
                  required: 'You must agree to report genuine civic problems',
                })}
                className="mt-0.5 rounded text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span>
                I confirm that I will share genuine area-level information and follow the{' '}
                <Link to="/guidelines" className="text-[#2563EB] font-semibold hover:underline">
                  CivicSolve Guidelines
                </Link>
                . <span className="text-red-500">*</span>
              </span>
            </label>
            {fieldHasError('terms') && errors.terms && (
              <p className="mt-1 text-xs text-red-600">{errors.terms.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <FiUserPlus className="w-4 h-4" />
            {isSubmitting ? 'Sending Code...' : 'Send Verification Code'}
          </button>
        </form>
        ) : (
          <form onSubmit={onVerifyOtp} noValidate className="space-y-4">
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
              <h2 className="font-semibold">Verify your email address</h2>
              <p className="mt-1">
                Enter the 8-digit code sent to <strong>{pendingEmail}</strong>. The code expires in{' '}
                {Math.floor(otpTiming.expires / 60)}:{String(otpTiming.expires % 60).padStart(2, '0')}.
              </p>
            </div>

            {otpError && (
              <p
                id="signup-otp-error"
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {otpError}
              </p>
            )}

            <div>
              <label htmlFor="signup-otp" className="block text-sm font-semibold text-slate-700 mb-1">
                Verification Code <span className="text-red-500">*</span>
              </label>
              <input
                id="signup-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={8}
                value={otpCode}
                onChange={(event) => {
                  setOtpCode(event.target.value.replace(/\D/g, '').slice(0, 8));
                  setOtpError('');
                }}
                aria-describedby={otpError ? 'signup-otp-error' : undefined}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-center text-lg tracking-[0.35em] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <button
              type="submit"
              disabled={isVerifying || otpTiming.expires === 0}
              className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isVerifying ? 'Verifying...' : 'Verify Email and Create Account'}
            </button>

            {otpTiming.expires > 0 ? (
              <button
                type="button"
                onClick={onResendOtp}
                disabled={isResending || otpTiming.resend > 0}
                className="w-full px-4 py-2 rounded-xl text-sm font-semibold text-[#2563EB] hover:bg-blue-50 disabled:text-slate-400 disabled:cursor-not-allowed"
              >
                {isResending
                  ? 'Sending...'
                  : otpTiming.resend > 0
                    ? `Resend code in ${otpTiming.resend}s`
                    : 'Resend code'}
              </button>
            ) : (
              <p className="text-center text-sm text-slate-600">
                This code has expired.{' '}
                <button
                  type="button"
                  onClick={editSignupDetails}
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  Return to signup to request another code
                </button>
              </p>
            )}

            <button
              type="button"
              onClick={editSignupDetails}
              className="w-full px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Change signup details
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
