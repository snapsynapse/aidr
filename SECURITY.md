# Security Policy

## Supported Versions

AIDR is pre-1.0 and Inactive (no longer actively developed). Security-relevant fixes are made on `main` as time allows; the specification is ratified at v0.2.0.

## Reporting a Vulnerability

Use [GitHub private vulnerability reporting](https://github.com/snapsynapse/aidr/security/advisories/new) or email `info@snapsynapse.com`. Include the following details.

- Affected file or tool and its version
- Reproduction steps
- Expected and observed behavior
- Any known impact

Please do not open a public issue for exploitable vulnerabilities before disclosure coordination.

## Security Notes

AIDR is a plain-markdown record format plus a zero-dependency reference linter. It is not an authorization mechanism, secrets store, or execution runtime, and it does not grant or revoke access to anything. Repository access control is the actual security boundary for who can write or arbitrate a record. `tools/aidr-lint.mjs` only reads the files it is pointed at.
