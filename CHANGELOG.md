# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `.gitattributes`, `CODEOWNERS`, and this changelog to align repository baseline.
- `./package.json` export subpath and `publishConfig.provenance` for supply-chain transparency.
- Expanded `README.md` with a full API catalog and verification steps for human and AI consumers.

## [1.0.1] - 2026-12-26

### Fixed

- Explicit ESM `.js` extensions on all internal `src/` imports.
- Added a post-build dist smoke check.

## [1.0.0] - 2026-12-26

### Added

- South African date (`formatDate`, `formatShortDate`) and ZAR currency
  (`formatZAR`, `formatCompactZAR`, `formatCurrency`) formatters.
- SARS VAT201 filing-period, deadline, and reminder-date calculations.
- South African public-holiday calendar and business-day helpers.
- E.164 SA phone number normalisation, validation, and display formatting.
- Firestore `stripUndefinedDeep` payload sanitiser and timestamp normalisation helpers.

[Unreleased]: https://github.com/epicscrum/sa-utils/compare/v1.0.1...HEAD
[1.0.1]: https://github.com/epicscrum/sa-utils/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/epicscrum/sa-utils/releases/tag/v1.0.0
