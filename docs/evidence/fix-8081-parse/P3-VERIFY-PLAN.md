# P3 VERIFY LIVE - Test Plan

## Status

Old Metro (PID 20788) from user's arise still running on 8081. Contains old validation code.

## Options

1. **Browser reload may pick up new code** (Metro serves forgemind-mobile, fix committed)
2. **Need arise restart** if Metro cached bundle

## Test in Browser

URL: http://localhost:8081

Steps:
1. Hard refresh (Ctrl+Shift+R) to clear any cached bundle
2. Navigate to Reference Review (add step in brief if needed)
3. Upload Inosuke reference image
4. Observe: should show 6 component cards, NO "Analysis failed" error
5. Check console for errors (red lines)
6. Screenshot evidence

## If Still Fails

Metro needs restart. User must run:
```powershell
cd forgemind-mobile\scripts
.\stop-all.ps1  # Kills old Metro
.\start-all.ps1  # Starts with new code (admin required)
```

## Test Images

1. **Inosuke**: forgemind-mobile/docs/evidence/wire-garments/live/sample-inosuke.png
2. **Luck**: Find in fixtures or evidence folders (known good reference photo)
