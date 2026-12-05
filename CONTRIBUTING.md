# Contributing to CHURCHCAST

Church media volunteers, developers, designers and translators are all welcome.

1. Open an issue describing the change or the problem.
2. Fork, branch, and keep changes focused.
3. Run `python scripts/build/site.py`, `python scripts/validation/validate.py` and `node --test tests/*.mjs`.
4. Open a pull request and fill in the template.

## Rules

- Change scenes in `scripts/build/spec.mjs` and rebuild; do not hand-edit generated JSON.
- Say what you tested and on what equipment. Never mark untested work as working.
- Link only official download sources; do not commit third-party binaries.
- Only submit graphics, text, hymns or photos you have the right to share. No identifiable people without permission.
- Never commit stream keys, passwords, `service.json` or personal file paths.
- Graphics are contributed under CC0, code under MIT, documentation under CC BY 4.0.
