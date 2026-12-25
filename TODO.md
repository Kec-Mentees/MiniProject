# TODO

- [ ] Email verification
- [ ] Add production admin provisioning: create the first admin through a private, one-time bootstrap command only when no admin exists. Use a strong deployment-managed secret, BCrypt-hash the password, and disable/remove the bootstrap secret after creation. Do not expose public admin signup or enable demo seeding in production.
- [ ] Longer term, support admin invitations with verified email and MFA.

