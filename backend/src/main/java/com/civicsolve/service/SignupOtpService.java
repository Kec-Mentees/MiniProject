package com.civicsolve.service;

import com.civicsolve.dto.Dtos.AuthResponse;
import com.civicsolve.dto.Dtos.SignupOtpResponse;
import com.civicsolve.dto.Dtos.SignupOtpVerifyRequest;
import com.civicsolve.dto.Dtos.SignupRequest;
import com.civicsolve.exception.ApiException;
import com.civicsolve.model.SignupOtpChallengeEntity;
import com.civicsolve.repository.SignupOtpChallengeRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import jakarta.mail.MessagingException;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Objects;

@Service
public class SignupOtpService {
    private static final int OTP_DIGITS = 8;
    private static final int OTP_RANGE = 100_000_000;
    private static final int MAX_RESENDS = 4;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final SignupOtpChallengeRepository challengeRepository;
    private final AuthService authService;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;
    private final Resource signupVerificationHtmlTemplate;
    private final Resource signupVerificationTextTemplate;
    private final String otpHashSecret;
    private final String mailHost;
    private final String mailUsername;
    private final String mailPassword;
    private final String mailFrom;
    private final boolean smtpAuth;
    private final long expirationSeconds;
    private final long resendIntervalSeconds;
    private final int maxAttempts;
    private final long lockoutSeconds;

    public SignupOtpService(
            SignupOtpChallengeRepository challengeRepository,
            AuthService authService,
            PasswordEncoder passwordEncoder,
            JavaMailSender mailSender,
            @Value("classpath:templates/signup-verification-email.html") Resource signupVerificationHtmlTemplate,
            @Value("classpath:templates/signup-verification-email.txt") Resource signupVerificationTextTemplate,
            @Value("${app.signup-otp.hash-secret:}") String otpHashSecret,
            @Value("${MAIL_HOST:}") String mailHost,
            @Value("${MAIL_USERNAME:}") String mailUsername,
            @Value("${MAIL_PASSWORD:}") String mailPassword,
            @Value("${app.mail.from:}") String mailFrom,
            @Value("${MAIL_SMTP_AUTH:true}") boolean smtpAuth,
            @Value("${app.signup-otp.expiration-seconds:600}") long expirationSeconds,
            @Value("${app.signup-otp.resend-interval-seconds:60}") long resendIntervalSeconds,
            @Value("${app.signup-otp.max-attempts:5}") int maxAttempts,
            @Value("${app.signup-otp.lockout-seconds:900}") long lockoutSeconds
    ) {
        this.challengeRepository = challengeRepository;
        this.authService = authService;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
        this.signupVerificationHtmlTemplate = signupVerificationHtmlTemplate;
        this.signupVerificationTextTemplate = signupVerificationTextTemplate;
        this.otpHashSecret = otpHashSecret;
        this.mailHost = mailHost;
        this.mailUsername = mailUsername;
        this.mailPassword = mailPassword;
        this.mailFrom = mailFrom;
        this.smtpAuth = smtpAuth;
        this.expirationSeconds = expirationSeconds;
        this.resendIntervalSeconds = resendIntervalSeconds;
        this.maxAttempts = maxAttempts;
        this.lockoutSeconds = lockoutSeconds;
    }

    @Transactional
    public SignupOtpResponse sendCode(SignupRequest request) {
        ensureDeliveryConfiguration();
        ensureOtpConfiguration();
        SignupOtpChallengeEntity candidate = authService.prepareSignup(request);
        Instant now = Instant.now();
        SignupOtpChallengeEntity existing = challengeRepository.findByEmailForUpdate(candidate.getEmail())
                .orElse(null);
        SignupOtpChallengeEntity challenge = existing == null ? candidate : existing;
        int resendCount = 0;
        int failedAttempts = 0;

        if (existing != null) {
            if (challenge.getLockedUntil() != null && challenge.getLockedUntil().isAfter(now)) {
                throw ApiException.conflict("Too many verification attempts. Please try again later.");
            }
            if (challenge.getExpiresAt().isAfter(now)) {
                if (!sameSignup(challenge, candidate, request.password())) {
                    throw ApiException.conflict(
                            "A signup verification is already in progress for this email. Wait for it to expire before restarting.");
                }
                ensureResendAvailable(challenge, now);
                resendCount = challenge.getResendCount() + 1;
                failedAttempts = challenge.getFailedAttempts();
            } else {
                copySignup(candidate, challenge);
                challenge.setLockedUntil(null);
            }
        }

        return issueCode(challenge, now, resendCount, failedAttempts);
    }

    @Transactional
    public SignupOtpResponse resendCode(String requestedEmail) {
        ensureDeliveryConfiguration();
        ensureOtpConfiguration();
        String email = requestedEmail.trim().toLowerCase(Locale.ROOT);
        Instant now = Instant.now();
        SignupOtpChallengeEntity challenge = challengeRepository.findByEmailForUpdate(email)
                .orElseThrow(() -> ApiException.badRequest("Signup verification was not found. Request a new code."));
        if (!challenge.getExpiresAt().isAfter(now)) {
            throw ApiException.badRequest("Verification code has expired. Enter your details and request a new code.");
        }
        ensureResendAvailable(challenge, now);
        return issueCode(challenge, now, challenge.getResendCount() + 1, challenge.getFailedAttempts());
    }

    @Scheduled(fixedDelay = 900_000)
    @Transactional
    public void deleteExpiredChallenges() {
        challengeRepository.deleteAllByExpiresAtBefore(Instant.now());
    }

    private SignupOtpResponse issueCode(
            SignupOtpChallengeEntity challenge,
            Instant now,
            int resendCount,
            int failedAttempts
    ) {
        String code = generateCode();
        challenge.setOtpHash(hashOtp(challenge.getEmail(), code));
        challenge.setExpiresAt(now.plusSeconds(expirationSeconds));
        challenge.setLastSentAt(now);
        challenge.setFailedAttempts(failedAttempts);
        challenge.setResendCount(resendCount);
        challenge.setLockedUntil(null);
        challengeRepository.saveAndFlush(challenge);
        sendEmail(challenge.getEmail(), code);

        return new SignupOtpResponse(expirationSeconds, resendIntervalSeconds);
    }

    private void ensureResendAvailable(SignupOtpChallengeEntity challenge, Instant now) {
        if (challenge.getLockedUntil() != null && challenge.getLockedUntil().isAfter(now)) {
            throw ApiException.conflict("Too many verification attempts. Please try again later.");
        }
        Instant resendAvailableAt = challenge.getLastSentAt().plusSeconds(resendIntervalSeconds);
        if (resendAvailableAt.isAfter(now)) {
            long waitSeconds = Math.max(1, Duration.between(now, resendAvailableAt).toSeconds());
            throw ApiException.conflict("Please wait " + waitSeconds + " seconds before requesting another code.");
        }
        if (challenge.getResendCount() >= MAX_RESENDS) {
            throw ApiException.conflict("Resend limit reached. Please wait for this code to expire before trying again.");
        }
    }

    @Transactional(noRollbackFor = ApiException.class)
    public AuthResponse verifyCode(SignupOtpVerifyRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        Instant now = Instant.now();
        SignupOtpChallengeEntity challenge = challengeRepository.findByEmailForUpdate(email)
                .orElseThrow(() -> ApiException.badRequest("Verification code is invalid or expired."));

        if (!challenge.getExpiresAt().isAfter(now)) {
            challengeRepository.delete(challenge);
            throw ApiException.badRequest("Verification code has expired. Request a new code.");
        }
        if (challenge.getLockedUntil() != null && challenge.getLockedUntil().isAfter(now)) {
            throw ApiException.conflict("Too many verification attempts. Please try again later.");
        }

        byte[] expected = HexFormat.of().parseHex(challenge.getOtpHash());
        byte[] supplied = HexFormat.of().parseHex(hashOtp(email, request.code()));
        if (!MessageDigest.isEqual(expected, supplied)) {
            int failedAttempts = challenge.getFailedAttempts() + 1;
            challenge.setFailedAttempts(failedAttempts);
            if (failedAttempts >= maxAttempts) {
                challenge.setLockedUntil(now.plusSeconds(lockoutSeconds));
                throw ApiException.conflict("Too many incorrect codes. Request a new code later.");
            }
            throw ApiException.badRequest("Verification code is incorrect.");
        }

        AuthResponse response = authService.createVerifiedAccount(challenge);
        challengeRepository.delete(challenge);
        return response;
    }

    private void ensureDeliveryConfiguration() {
        if (mailHost.isBlank() || mailFrom.isBlank()
                || (smtpAuth && (mailUsername.isBlank() || mailPassword.isBlank()))) {
            throw ApiException.unavailable(
                    "Signup email delivery is not configured. Contact the site administrator.");
        }
    }

    private void ensureOtpConfiguration() {
        if (otpHashSecret.getBytes(StandardCharsets.UTF_8).length < 32
                || expirationSeconds < 60
                || resendIntervalSeconds < 1
                || maxAttempts < 1
                || lockoutSeconds < 1) {
            throw ApiException.unavailable(
                    "Signup verification is not configured correctly. Contact the site administrator.");
        }
    }

    private String generateCode() {
        int value = SECURE_RANDOM.nextInt(OTP_RANGE);
        return String.format(Locale.ROOT, "%0" + OTP_DIGITS + "d", value);
    }

    private String hashOtp(String email, String code) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(otpHashSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal((email + ":" + code).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Could not hash signup verification code", e);
        }
    }

    private void sendEmail(String email, String code) {
        try {
            MimeMessageHelper message = new MimeMessageHelper(mailSender.createMimeMessage(), true, "UTF-8");
            message.setFrom(mailFrom);
            message.setTo(email);
            message.setSubject("Your CivicSolve signup verification code");
            String expiryMinutes = String.valueOf(Math.max(1, expirationSeconds / 60));
            message.setText(
                    renderTemplate(signupVerificationTextTemplate, code, expiryMinutes),
                    renderTemplate(signupVerificationHtmlTemplate, code, expiryMinutes)
            );
            mailSender.send(message.getMimeMessage());
        } catch (IOException e) {
            throw new IllegalStateException("Could not load signup verification email templates", e);
        } catch (MailException | MessagingException e) {
            throw ApiException.unavailable("Unable to send the verification email. Please try again later.");
        }
    }

    private String renderTemplate(Resource template, String code, String expiryMinutes) throws IOException {
        try (var input = template.getInputStream()) {
            String content = new String(input.readAllBytes(), StandardCharsets.UTF_8);
            return content
                    .replace("{{OTP}}", code)
                    .replace("{{EXPIRY_MINUTES}}", expiryMinutes);
        }
    }

    private boolean sameSignup(
            SignupOtpChallengeEntity stored,
            SignupOtpChallengeEntity candidate,
            String rawPassword
    ) {
        return stored.getName().equals(candidate.getName())
                && passwordEncoder.matches(rawPassword, stored.getPasswordHash())
                && stored.getPhone().equals(candidate.getPhone())
                && stored.getRole().equals(candidate.getRole())
                && Objects.equals(stored.getDepartment(), candidate.getDepartment())
                && Objects.equals(stored.getCompanyName(), candidate.getCompanyName())
                && Objects.equals(stored.getCollegeName(), candidate.getCollegeName())
                && Objects.equals(stored.getCollegeVerificationStatus(), candidate.getCollegeVerificationStatus())
                && Objects.equals(stored.getCollegeRequestName(), candidate.getCollegeRequestName())
                && Objects.equals(stored.getCollegeRequestEmail(), candidate.getCollegeRequestEmail())
                && sameValues(stored.getIndustryFields(), candidate.getIndustryFields());
    }

    private boolean sameValues(List<String> first, List<String> second) {
        return first.size() == second.size() && first.containsAll(second);
    }

    private void copySignup(SignupOtpChallengeEntity source, SignupOtpChallengeEntity target) {
        target.setName(source.getName());
        target.setPasswordHash(source.getPasswordHash());
        target.setPhone(source.getPhone());
        target.setRole(source.getRole());
        target.setDepartment(source.getDepartment());
        target.setCompanyName(source.getCompanyName());
        target.setCollegeName(source.getCollegeName());
        target.setCollegeVerificationStatus(source.getCollegeVerificationStatus());
        target.setCollegeRequestName(source.getCollegeRequestName());
        target.setCollegeRequestEmail(source.getCollegeRequestEmail());
        target.getIndustryFields().clear();
        target.getIndustryFields().addAll(source.getIndustryFields());
    }
}
