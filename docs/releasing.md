# Release and Publishing

## Release checklist

- [ ] Check current OBS, HymnFlow and plugin releases; update versions
- [ ] Rebuild graphics, collections, profiles, packages, site
- [ ] `python scripts/validation/validate.py --links`
- [ ] `verify-obs.mjs` against a throwaway portable OBS
- [ ] Clean Windows install following only the manual; record the result
- [ ] Update CHANGELOG, compatibility report and known issues
- [ ] Scan for stream keys and personal paths

## GitHub

Repository: <https://github.com/ebena107/churchcast>. It starts **private** with a draft release.

To go public:

```powershell
gh repo edit ebena107/churchcast --visibility public --accept-visibility-change-consequences
```

Then set **Settings > Pages > Source: GitHub Actions**, re-run the workflow, and publish the draft:

```powershell
gh release edit v0.1.0 --draft=false --repo ebena107/churchcast
```

To refresh release files after a rebuild:

```powershell
gh release upload v0.1.0 (Get-ChildItem dist\*) --clobber --repo ebena107/churchcast
```
