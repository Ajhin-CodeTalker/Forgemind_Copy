# ForgeMind Remote Testing - Quick Start

Your ForgeMind stack is ready for remote testing via Tailscale. This allows you to test the app on your phone (cellular data) while the laptop stays at home.

## Setup Required (One-Time)

### 1. Sign in to Tailscale

```powershell
# Install (already done)
# winget install tailscale.tailscale

# Sign in (opens browser)
tailscale up
```

After signing in, **enable "Run unattended"** in the Tailscale system tray icon (right-click → Settings).

### 2. Run Setup Scripts (Administrator PowerShell)

**Right-click PowerShell → Run as Administrator**, then:

```powershell
cd "c:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-mobile"

# Configure firewall (Tailscale scope only)
.\scripts\setup-firewall.ps1

# Configure power settings (no sleep when plugged in)
.\scripts\setup-power.ps1

# Configure auto-start on boot
.\scripts\setup-autostart.ps1
```

## Daily Use

### Start Services

**Normal PowerShell** (not Administrator):

```powershell
cd "c:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-mobile"

.\scripts\start-all.ps1
```

This will print your Tailscale IP and the Expo Go URL. **Copy the IP address.**

### Check Status

```powershell
.\scripts\check-services.ps1
```

Shows:
- Tailscale IP
- Listening ports
- Health check results
- Expo Go URL for your phone

### Stop Services

```powershell
.\scripts\stop-all.ps1
```

## Phone Testing

### Setup (One-Time)
1. Install **Tailscale** app on your phone
2. Sign in (same account as laptop)
3. Install **Expo Go** app

### Every Test Session
1. **Laptop**: Run `.\scripts\start-all.ps1`, note the Tailscale IP
2. **Phone**: Open Tailscale app, verify "Connected"
3. **Phone**: Turn off Wi-Fi (Settings → Wi-Fi → Off)
4. **Phone**: Test backend in browser: `http://<tailscale-ip>:3000/health`
   - Should show JSON: `{"status":"healthy",...}`
5. **Phone**: Open Expo Go → "Enter URL manually"
6. **Phone**: Type: `exp://<tailscale-ip>:8081`
7. Wait for bundle to load (first load: 30-60 seconds)
8. Test the app!

## Troubleshooting

### Services won't start
Check logs:
- Backend: `forgemind-backend\backend.log`
- Flask: `forgemind-ai\api_err.log`
- Metro: `forgemind-mobile\metro.log`

### Phone can't reach backend
1. Verify Tailscale: `tailscale status` on laptop
2. Verify firewall: `Get-NetFirewallRule -DisplayName 'ForgeMind-*'`
3. Verify backend listening: `Get-NetTCPConnection -LocalPort 3000`

### More Help
See detailed docs:
- `forgemind-mobile\scripts\README.md` - Full documentation
- `forgemind-mobile\REMOTE_TESTING_SETUP.md` - Complete setup report
- `forgemind-mobile\PHONE_TESTING_CHECKLIST.md` - Testing checklist

## What Happens After Reboot

**Automatic** (if setup-autostart.ps1 was run):
1. Laptop boots
2. PostgreSQL starts
3. Tailscale connects
4. After 2 minutes: Backend, Flask, Metro start automatically

**Manual** (if auto-start not configured):
Just run `.\scripts\start-all.ps1` after boot.

## Security

✓ No public exposure (Tailscale private network only)
✓ Firewall scoped to Tailscale range (100.64.0.0/10)
✓ Flask isolated (localhost only)
✓ Postgres isolated (127.0.0.1)
✓ All auth preserved (no security disabled)

## File Locations

- **Scripts**: `forgemind-mobile\scripts\` (committed to git)
- **Docs**: `forgemind-mobile\REMOTE_TESTING_SETUP.md`
- **Branch**: `chore/remote-testing`
- **Commits**: `c7c8bbe`, `795bbe7`, `15a8f29`

## Quick Commands

```powershell
# Start everything
.\scripts\start-all.ps1

# Check status
.\scripts\check-services.ps1

# Stop everything
.\scripts\stop-all.ps1

# Tailscale IP
tailscale ip -4

# View logs
Get-Content forgemind-backend\backend.log -Tail 50
Get-Content forgemind-ai\api_err.log -Tail 50
Get-Content forgemind-mobile\metro.log -Tail 50
```

---

**Next**: Run the setup scripts above, then test with your phone on cellular!
