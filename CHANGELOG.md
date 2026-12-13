# Changelog

Format: Keep a Changelog. Versioning: Semantic Versioning.

## [Unreleased]

### Added
- Setup assistant (`Install-ChurchCast.bat`, `tools/Setup-ChurchCast.ps1`): adds the collection, a chosen profile and the HymnFlow dock to OBS, with backups, dry run and undo.
- Setup assistant asks for church name, service title, speaker, contact, scripture reference, countdown, accent colour, logo and noise suppression (or takes them as options); a wizard-built package is not asked again.
- Setup Wizard warns when the accent colour is too dark to read.

### Fixed
- HymnFlow install steps: its ZIP contains one top-level folder, so it must be extracted to `C:\` and renamed to `HymnFlow`.

## [0.1.0] - 2026-12-05

### Added
- Small, Standard (preview) and Advanced (preview) OBS 33.0.3 scene collections.
- Three streaming profiles, original graphics, countdown timer, path helper.
- HymnFlow 2.12.0 integration for lyrics and scripture.
- Documentation site with search, Setup Wizard, download packages, validation scripts.
