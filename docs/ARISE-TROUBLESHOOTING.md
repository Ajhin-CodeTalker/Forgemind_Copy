# Arise Troubleshooting

## The Three Doors

ForgeMind needs three services running:

1. **Backend** (Express, port 3000): Main API
2. **Extraction** (Flask reference_api.py, port 5055): Reference image analysis
3. **Metro** (Expo, port 8081): Serves the app to web and phone

## Check Services in Chrome

Open these URLs in Chrome:

- **Backend**: http://localhost:3000/health (should show `{"ok":true}`)
- **Extraction**: http://localhost:5055/api/health (should show JSON with `segmentation_loaded`, `pose_loaded`, `style_loaded`)
- **Metro**: http://localhost:8081 (should load the app)

If any fail, see below.

## How to Check Which Program Owns a Port

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen
Get-NetTCPConnection -LocalPort 5055 -State Listen
Get-NetTCPConnection -LocalPort 8081 -State Listen
```

Look at the `OwningProcess` column (PID). Then:

```powershell
Get-Process -Id <PID>
```

## Firewall Rules for LAN Access (Phone Testing)

**When Tailscale is NOT signed in**, arise falls back to your LAN IP (e.g. 192.168.x.x). Your phone must be on the SAME Wi-Fi network.

**Problem**: Windows Firewall blocks incoming LAN connections by default.

**Solution**: Run these commands in **admin PowerShell**:

```powershell
# Backend (port 3000)
New-NetFirewallRule -DisplayName "ForgeMind-Backend-3000-LAN" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow -RemoteAddress LocalSubnet -Profile Private

# Extraction (port 5055)
New-NetFirewallRule -DisplayName "ForgeMind-Extraction-5055-LAN" -Direction Inbound -LocalPort 5055 -Protocol TCP -Action Allow -RemoteAddress LocalSubnet -Profile Private

# Metro (port 8081)
New-NetFirewallRule -DisplayName "ForgeMind-Metro-8081-LAN" -Direction Inbound -LocalPort 8081 -Protocol TCP -Action Allow -RemoteAddress LocalSubnet -Profile Private
```

**Check if rules exist**:

```powershell
Get-NetFirewallRule -DisplayName "ForgeMind-*-LAN"
```

## Common Issues

### Metro Says "DOWN (timeout)" but It's Actually UP

**Cause**: First Metro build is slow (60-180 seconds). Arise now waits up to 180s and prints progress messages.

**Fix**: Wait for "Metro is still building..." messages. Check `logs\metro-out.log` for progress.

### Backend Starts but /health Returns 404

**Cause**: Backend code changed, dist is stale, or `npm run dev` failed.

**Fix**: Check `logs\backend-err.log` for TypeScript errors. Arise uses `npm run dev` (ts-node, not stale dist).

### Extraction Service Never Responds

**Cause**: Model download in progress, or models failed to load.

**Fix**: 
1. Check `logs\extraction-out.log` and `logs\extraction-err.log`
2. Models download on first run (1-2 GB). Wait up to 5 minutes.
3. If models fail: `cd forgemind-ai; .venv\Scripts\python -c "from reference_extraction import ReferencePipeline; ReferencePipeline()"`

### Phone Shows "Network request failed" or Timeout

**Cause 1**: Phone not on same Wi-Fi (LAN mode) or Tailscale not connected (Tailscale mode).

**Fix**: Verify phone Wi-Fi matches PC Wi-Fi, or sign into Tailscale on phone.

**Cause 2**: Firewall blocks LAN access.

**Fix**: Run the firewall commands above (admin PowerShell).

**Cause 3**: Expo Go cached old IP or port.

**Fix**: Close Expo Go completely (kill app), reopen, paste URL again.

### Flask (api.py) Shows DOWN

**Cause**: Port 5000 conflict or Flask venv broken.

**Fix**:
1. Check if another program owns port 5000: `Get-NetTCPConnection -LocalPort 5000`
2. Kill that process or change Flask port
3. Verify venv: `forgemind-ai\.venv\Scripts\python.exe --version`

## Starting Fresh

1. Stop all: `.\scripts\stop-all.ps1`
2. Verify ports free: `Get-NetTCPConnection -LocalPort 3000,5000,5055,8081 -State Listen` (should be empty)
3. Start all: `.\scripts\start-all.ps1`

## Logs

All logs are in `forgemind-mobile\logs\`:

- `backend-out.log`, `backend-err.log`
- `flask-out.log`, `flask-err.log`
- `extraction-out.log`, `extraction-err.log`
- `metro-out.log`, `metro-err.log`
- `last-run.txt` (full arise output)

Check these when a service is DOWN.
