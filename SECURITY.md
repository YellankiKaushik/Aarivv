# Security policy

## Scope

Aariv 0.1.0 is a reviewed local release candidate; actual protected hosted verification is separate. See [release status](docs/release/STATUS.md) and [security architecture](docs/security/SECURITY_AND_PRIVACY.md). No production security certification or support SLA is claimed.

## Responsible reporting

Do not publish secrets, exploit details, personal workspace data or reviewer identities in public issues. If GitHub's private vulnerability reporting is enabled, use the repository **Security → Report a vulnerability** flow. Otherwise contact the repository owner privately through a channel they explicitly provide; a dedicated security address has not been established. Provide a minimal reproduction using fictional data, affected version/path, impact and a suggested mitigation. Do not test other users, perform external writes, consume paid credits or probe deployment protection without authorization.

## Protective controls

- Local loopback, exact origin/CSRF and input admission; no public local-server exposure.
- Server-only credentials, scoped Auth/membership, revocable sessions, CAS and durable usage reservation.
- Paid access, connector mutations and worker grants require explicit authorization; reviewer accounts expire and cannot inherit owner privileges.
- Model responses are untrusted data; only reviewed and validated changes reach the task lifecycle.
- Private receipts and state stay ignored; source and deployment scans reject credentials and private paths.

If credentials may have leaked, stop the affected service, privately revoke/rotate it via its official dashboard, review scoped audit evidence and retest. Do not publish the value or rewrite Git history automatically. Recovery: [runbooks](docs/runbooks/OPERATIONS.md).
