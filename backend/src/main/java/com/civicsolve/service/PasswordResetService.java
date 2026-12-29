package com.civicsolve.service;

import com.civicsolve.dto.Dtos.PasswordResetCompleteRequest;
import com.civicsolve.dto.Dtos.PasswordResetRequest;
import com.civicsolve.dto.Dtos.PasswordResetVerifyRequest;
import com.civicsolve.dto.Dtos.PasswordResetVerifyResponse;
import com.civicsolve.dto.Dtos.SignupOtpResponse;
import com.civicsolve.exception.ApiException;
import com.civicsolve.model.PasswordResetChallengeEntity;
import com.civicsolve.model.UserEntity;
import com.civicsolve.repository.PasswordResetChallengeRepository;
import com.civicsolve.repository.UserRepository;
import com.civicsolve.util.TextValidation;
import jakarta.mail.MessagingException;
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
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Optional;

@Service
public class PasswordResetService {
    private static final int OTP_DIGITS = 8;
    private static final int OTP_RANGE = 100_000_000;
    private static final int MAX_RESENDS = 4;
    private static final int RESET_TOKEN_BYTES = 32;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final PasswordResetChallengeRepository challengeRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;
    private final Resource resetHtmlTemplate;
    private final Resource resetTextTemplate;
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

    public PasswordResetService(
            PasswordResetChallengeRepository challengeRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JavaMailSender mailSender,
            @Value("classpath:templates/password-reset-email.html") Resource resetHtmlTemplate,
            @Value("classpath:templates/password-reset-email.txt") Resource resetTextTemplate,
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
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
        this.resetHtmlTemplate = resetHtmlTemplate;
        this.resetTextTemplate = resetTextTemplate;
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
    public SignupOtpResponse requestCode(PasswordResetRequest request) {
        ensureDeliveryConfiguration();
        ensureOtpConfiguration();
        String email = normalizeEmail(request.email());
        Instant now = Instant.now();
        Optional<UserEntity> activeUser = userRepository.findByEmailIgnoreCase(email)
                .filter(user -> !user.isRemoved());
        String emailHash = hashValue(email, "challenge", "v1");
        PasswordResetChallengeEntity challenge = challengeRepository.findByEmailHashForUpdate(emailHash)
                .orElseGet(() -> {
                    PasswordResetChallengeEntity created = new PasswordResetChallengeEntity();
                    created.setEmailHash(emailHash);
                    return created;
                });

        int resendCount = 0;
        int failedAttempts = 0;
        if (challenge.getLastSentAt() != null) {
            ensureNotLocked(challenge, now);
            if (challenge.getExpiresAt().isAfter(now)) {
                ensureResendAvailable(challenge, now);
                resendCount = challenge.getResendCount() + 1;
                failedAttempts = challenge.getFailedAttempts();
            }
        }

        challenge.setUserId(activeUser.map(UserEntity::getId).orElse(null));
        return issueCode(challenge, email, now, resendCount, failedAttempts, activeUser.isPresent());
    }

    @Transactional(noRollbackFor = ApiException.class)
    public PasswordResetVerifyResponse verifyCode(PasswordResetVerifyRequest request) {
        ensureOtpConfiguration();
        String email = normalizeEmail(request.email());
        Instant now = Instant.now();
        PasswordResetChallengeEntity challenge = challengeRepository
                .findByEmailHashForUpdate(hashValue(email, "challenge", "v1"))
                .orElseThrow(() -> ApiException.badRequest("Verification code is invalid or expired."));

        if (!challenge.getExpiresAt().isAfter(now)) {
            challengeRepository.delete(challenge);
            throw ApiException.badRequest("Verification code has expired. Request a new code.");
        }
        ensureNotLocked(challenge, now);
        if (challenge.getVerifiedAt() != null) {
            throw ApiException.badRequest("Verification code is invalid or expired.");
        }

        byte[] expected = HexFormat.of().parseHex(challenge.getOtpHash());
        byte[] supplied = HexFormat.of().parseHex(hashValue(email, "otp", request.code()));
        if (!MessageDigest.isEqual(expected, supplied)) {
            int failedAttempts = challenge.getFailedAttempts() + 1;
            challenge.setFailedAttempts(failedAttempts);
            if (failedAttempts >= maxAttempts) {
                challenge.setLockedUntil(now.plusSeconds(lockoutSeconds));
                throw ApiException.conflict("Too many incorrect codes. Request a new code later.");
            }
            throw ApiException.badRequest("Verification code is incorrect.");
        }

        UserEntity user = challenge.getUserId() == null ? null :
                userRepository.findById(challenge.getUserId()).filter(account -> !account.isRemoved()).orElse(null);
        if (user == null || !user.getEmail().equalsIgnoreCase(email)) {
            challengeRepository.delete(challenge);
            throw ApiException.badRequest("Verification code is invalid or expired.");
        }

        String resetToken = generateResetToken();
        challenge.setVerifiedAt(now);
        challenge.setExpiresAt(now.plusSeconds(expirationSeconds));
        challenge.setResetTokenHash(hashValue(email, "reset", resetToken));
        challenge.setResetTokenExpiresAt(now.plusSeconds(expirationSeconds));
        challengeRepository.save(challenge);
        return new PasswordResetVerifyResponse(resetToken, expirationSeconds);
    }

    @Transactional
    public void completeReset(PasswordResetCompleteRequest request) {
        ensureOtpConfiguration();
        String email = normalizeEmail(request.email());
        if (!TextValidation.isValidPassword(request.newPassword())) {
            throw ApiException.badRequest("Min 8 characters with at least 1 letter, 1 number, and no spaces");
        }

        Instant now = Instant.now();
        PasswordResetChallengeEntity challenge = challengeRepository
                .findByEmailHashForUpdate(hashValue(email, "challenge", "v1"))
                .orElseThrow(() -> ApiException.badRequest("Reset session is invalid or expired. Request a new code."));
        if (challenge.getVerifiedAt() == null
                || challenge.getResetTokenHash() == null
                || challenge.getResetTokenExpiresAt() == null
                || !challenge.getResetTokenExpiresAt().isAfter(now)) {
            throw ApiException.badRequest("Reset session is invalid or expired. Request a new code.");
        }

        byte[] expected = HexFormat.of().parseHex(challenge.getResetTokenHash());
        byte[] supplied = HexFormat.of().parseHex(hashValue(email, "reset", request.resetToken()));
        if (!MessageDigest.isEqual(expected, supplied)) {
            throw ApiException.badRequest("Reset session is invalid or expired. Request a new code.");
        }

        UserEntity user = challenge.getUserId() == null ? null :
                userRepository.findById(challenge.getUserId()).filter(account -> !account.isRemoved()).orElse(null);
        if (user == null || !user.getEmail().equalsIgnoreCase(email)) {
            throw ApiException.badRequest("Reset session is invalid or expired. Request a new code.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        challengeRepository.delete(challenge);
    }

    @Scheduled(fixedDelay = 900_000)
    @Transactional
    public void deleteExpiredChallenges() {
        challengeRepository.deleteAllByExpiresAtBefore(Instant.now());
    }

    private SignupOtpResponse issueCode(
            PasswordResetChallengeEntity challenge,
            String email,
            Instant now,
            int resendCount,
            int failedAttempts,
            boolean sendEmail
    ) {
        String code = generateCode();
        challenge.setOtpHash(hashValue(email, "otp", code));
        challenge.setExpiresAt(now.plusSeconds(expirationSeconds));
        challenge.setLastSentAt(now);
        challenge.setFailedAttempts(failedAttempts);
        challenge.setResendCount(resendCount);
        challenge.setLockedUntil(null);
        challenge.setVerifiedAt(null);
        challenge.setResetTokenHash(null);
        challenge.setResetTokenExpiresAt(null);
        challengeRepository.saveAndFlush(challenge);
        if (sendEmail) {
            sendEmail(email, code);
        }
        return new SignupOtpResponse(expirationSeconds, resendIntervalSeconds);
    }

    private void ensureNotLocked(PasswordResetChallengeEntity challenge, Instant now) {
        if (challenge.getLockedUntil() != null && challenge.getLockedUntil().isAfter(now)) {
            throw ApiException.conflict("Too many verification attempts. Please try again later.");
        }
    }

    private void ensureResendAvailable(PasswordResetChallengeEntity challenge, Instant now) {
        Instant resendAvailableAt = challenge.getLastSentAt().plusSeconds(resendIntervalSeconds);
        if (resendAvailableAt.isAfter(now)) {
            long waitSeconds = Math.max(1, Duration.between(now, resendAvailableAt).toSeconds());
            throw ApiException.conflict("Please wait " + waitSeconds + " seconds before requesting another code.");
        }
        if (challenge.getResendCount() >= MAX_RESENDS) {
            throw ApiException.conflict("Resend limit reached. Please wait for this code to expire before trying again.");
        }
    }

    private void ensureDeliveryConfiguration() {
        if (mailHost.isBlank() || mailFrom.isBlank()
                || (smtpAuth && (mailUsername.isBlank() || mailPassword.isBlank()))) {
            throw ApiException.unavailable(
                    "Password reset email delivery is not configured. Contact the site administrator.");
        }
    }

    private void ensureOtpConfiguration() {
        if (otpHashSecret.getBytes(StandardCharsets.UTF_8).length < 32
                || expirationSeconds < 60
                || resendIntervalSeconds < 1
                || maxAttempts < 1
                || lockoutSeconds < 1) {
            throw ApiException.unavailable(
                    "Password reset is not configured correctly. Contact the site administrator.");
        }
    }

    private String normalizeEmail(String value) {
        String email = value.trim().toLowerCase(Locale.ROOT);
        if (!TextValidation.isValidEmail(email)) {
            throw ApiException.badRequest("Enter a valid email address.");
        }
        return email;
    }

    private String generateCode() {
        int value = SECURE_RANDOM.nextInt(OTP_RANGE);
        return String.format(Locale.ROOT, "%0" + OTP_DIGITS + "d", value);
    }

    private String generateResetToken() {
        byte[] bytes = new byte[RESET_TOKEN_BYTES];
        SECURE_RANDOM.nextBytes(bytes);
        return HexFormat.of().formatHex(bytes);
    }

    private String hashValue(String email, String purpose, String value) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(otpHashSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal((email + ":" + purpose + ":" + value).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Could not hash password reset credential", e);
        }
    }

    private void sendEmail(String email, String code) {
        try {
            MimeMessageHelper message = new MimeMessageHelper(mailSender.createMimeMessage(), true, "UTF-8");
            message.setFrom(mailFrom);
            message.setTo(email);
            message.setSubject("Your CivicSolve password reset code");
            String expiryMinutes = String.valueOf(Math.max(1, expirationSeconds / 60));
            message.setText(
                    renderTemplate(resetTextTemplate, code, expiryMinutes),
                    renderTemplate(resetHtmlTemplate, code, expiryMinutes)
            );
            mailSender.send(message.getMimeMessage());
        } catch (IOException e) {
            throw new IllegalStateException("Could not load password reset email templates", e);
        } catch (MailException | MessagingException e) {
            throw ApiException.unavailable("Unable to send the password reset email. Please try again later.");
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
}
