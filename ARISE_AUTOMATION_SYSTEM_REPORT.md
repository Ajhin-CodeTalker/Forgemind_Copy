# Arise Automation System Report

**Generated:** November 2, 2026  
**System:** ForgeMind Development Environment  
**Purpose:** Automated startup and health verification for the complete ForgeMind stack

---

## Executive Summary

The "arise" automation system is a PowerShell-based orchestration tool designed to start and verify the complete ForgeMind development stack with a single voice command or keyword trigger. It manages four interconnected services (PostgreSQL, Backend, Flask AI, and Metro bundler) and provides comprehensive health verification via Tailscale networking.

**Key Features:**
- One-command startup for entire development stack
- Automated port conflict resolution
- Tailscale-first networking with LAN fallback
- Comprehensive health checks with color-coded status
- Automatic log management
- Admin privilege elevation handling
- Companion shutdown command ("rest")

---

## System Architecture

### Component Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    ARISE AUTOMATION                          │
├─────────────────────────────────────────────────────────────┤
│  Trigger: "arise" or direct script execution                │
│  Stop:    "rest" or stop-all.ps1                           │
└─────────────────────────────────────────────────────────────┘
                            │
                            ├──────────────────────────┐
                            ↓                          ↓
        ┌──────────────────────────┐    ┌──────────────────────────┐
        │   start-all.ps1          │    │   stop-all.ps1           │
        │   (Service Orchestrator) │    │   (Cleanup Tool)         │
        └──────────────────────────┘    └──────────────────────────┘
                            │
                            ↓
        ┌──────────────────────────────────────────────┐
        │   check-services.ps1                         │
        │   (Health Verification & Status Monitor)     │
        └──────────────────────────────────────────────┘
```

### Services Managed

| Service | Port | Protocol | Purpose | Technology |
|---------|------|----------|---------|------------|
| **PostgreSQL** | 5432 | TCP | Database | PostgreSQL 16+ |
| **Backend** | 3000 | HTTP | API Server | Node.js + Express + TypeScript |
| **Flask AI** | 5000 | HTTP | ML/AI Services | Python 3.14 + Flask |
| **Metro** | 8081 | HTTP | React Native Bundler | Expo 58 + Metro |

---

## Component Details

### 1. start-all.ps1

**Location:** `forgemind-mobile\scripts\start-all.ps1`  
**Requirements:** PowerShell 5.1+, Administrator privileges  
**Purpose:** Orchestrate service startup in dependency order

#### Execution Flow

```
1. Privilege Check
   ├─ Detect if running as Administrator
   ├─ If not: re-launch elevated
   └─ If launched from shortcut: wait and display results

2. Port Cleanup (3000, 5000, 8081)
   ├─ Scan for active listeners
   ├─ Kill processes holding ports
   ├─ Kill stray node/python processes
   └─ Wait 2 seconds for port release

3. Networking Setup
   ├─ Check Tailscale connection
   ├─ Retrieve Tailscale IPv4 address
   ├─ If unavailable: fall back to LAN DHCP IP
   └─ Store IP for Metro configuration

4. PostgreSQL Verification
   ├─ Search for postgresql* service
   ├─ Check if running
   ├─ Start if stopped
   └─ Verify running state

5. Backend Startup
   ├─ Verify .env file exists
   ├─ Start in hidden window: npm start
   ├─ Redirect stdout → logs/backend-out.log
   ├─ Redirect stderr → logs/backend-err.log
   └─ Record PID

6. Flask AI Startup
   ├─ Verify .venv/Scripts/python.exe exists
   ├─ Start in hidden window: .venv/Scripts/python.exe src/api.py
   ├─ Redirect stdout → logs/flask-out.log
   ├─ Redirect stderr → logs/flask-err.log
   └─ Record PID

7. Metro Startup
   ├─ Set $env:REACT_NATIVE_PACKAGER_HOSTNAME to Tailscale IP
   ├─ Start in hidden window: npx expo start --clear
   ├─ Redirect stdout → logs/metro-out.log
   ├─ Redirect stderr → logs/metro-err.log
   └─ Record PID

8. Health Checks (after 15-second warmup)
   ├─ Backend: GET http://127.0.0.1:3000/health
   ├─ Flask: GET http://127.0.0.1:5000/health
   ├─ Metro: GET http://{tailscale-ip}:8081
   └─ Report UP/DOWN with log file references

9. Summary Display
   ├─ Print Expo Go connection URL: exp://{tailscale-ip}:8081
   ├─ Print backend test URL: http://{tailscale-ip}:3000/health
   ├─ Show phone testing instructions
   └─ Save full transcript to logs/last-run.txt
```

#### Key Features

- **Port Conflict Resolution:** Automatically kills processes blocking required ports
- **Graceful Degradation:** Falls back to LAN IP if Tailscale unavailable
- **Process Isolation:** Each service runs in hidden window with separate logs
- **Comprehensive Logging:** Full transcript saved to `logs/last-run.txt`
- **User Guidance:** Displays connection instructions for mobile testing

#### Parameters

- `-SkipHealthChecks`: Skip the 15-second wait and health verification

#### Output Example

```
===================================================
  ForgeMind Stack Startup
  Trigger: 'arise'  |  Stop: 'rest'
===================================================

[>] Freeing ports 3000, 5000, 8081...
  All ports already free
[>] Checking Tailscale status...
[OK] Tailscale connected: 100.64.0.123
[>] Checking PostgreSQL service...
[OK] PostgreSQL is running (postgresql-x64-16)
[>] Starting forgemind-backend...
[OK] Backend started (PID: 12345) -> logs\backend-*.log
[>] Starting forgemind-ai (Flask)...
[OK] Flask started (PID: 12346) -> logs\flask-*.log
[>] Starting Metro on 100.64.0.123...
[OK] Metro started (PID: 12347) -> logs\metro-*.log

[>] Waiting for services to initialize (15 seconds)...

[>] Health checks:
  Backend:  UP  (logs\backend-*.log)
  Flask:    UP  (logs\flask-*.log)
  Metro:    UP  (logs\metro-*.log)

===================================================
  All services started
===================================================

Phone Instructions:
  1. Install Tailscale on your phone and sign in
  2. Turn off Wi-Fi (cellular only)
  3. Open Expo Go > Enter URL manually
  4. Type: exp://100.64.0.123:8081

Test from phone browser:
  http://100.64.0.123:3000/health

Run check:  .\scripts\check-services.ps1
Stop:       .\scripts\stop-all.ps1 or say 'rest'
```

---

### 2. check-services.ps1

**Location:** `forgemind-mobile\scripts\check-services.ps1`  
**Requirements:** PowerShell 5.1+  
**Purpose:** Verify service status and networking configuration

#### Verification Checklist

1. **Tailscale Status**
   - Check if `tailscale ip -4` returns IPv4 address
   - Report connection status and IP

2. **Listening Ports**
   - Scan for active listeners on:
     - Port 3000 (Backend, expects 0.0.0.0)
     - Port 5000 (Flask AI, expects 0.0.0.0)
     - Port 8081 (Metro, expects Tailscale IP)
     - Port 5432 (PostgreSQL, expects 127.0.0.1)
   - Report actual listening addresses

3. **Health Endpoints**
   - Backend: `GET http://localhost:3000/health`
     - Expected response: `{"status": "ok", "version": "..."}`
   - Flask: `GET http://localhost:5000/health`
     - Expected response: `{"status": "ok", "service": "..."}`

4. **Firewall Rules**
   - Check for `ForgeMind-Backend-3000` rule
   - Check for `ForgeMind-Metro-8081` rule
   - Report enabled/disabled state

5. **Mobile Connection Instructions**
   - Display Expo Go URL: `exp://{tailscale-ip}:8081`
   - Display backend test URL: `http://{tailscale-ip}:3000/health`

#### Output Example

```
---------------------------------------------------
  ForgeMind Services Self-Check
---------------------------------------------------

[>] Tailscale Status
  [OK] Connected: 100.64.0.123

[>] Listening Ports
  [OK] Backend (Express) listening on 0.0.0.0:3000
  [OK] Flask AI listening on 0.0.0.0:5000
  [OK] Metro listening on 100.64.0.123:8081
  [OK] PostgreSQL listening on 127.0.0.1:5432

[>] Health Endpoints
  [OK] Backend: ok (version 0.1.0)
  [OK] Flask: ok (service: forgemind-ai)

[>] Firewall Rules (Tailscale scope)
  [OK] ForgeMind-Backend-3000 is active
  [OK] ForgeMind-Metro-8081 is active

---------------------------------------------------
  Expo Go URL
---------------------------------------------------

  On your phone (Tailscale connected, Wi-Fi off):
  1. Open Expo Go
  2. Tap 'Enter URL manually'
  3. Type: exp://100.64.0.123:8081

  Test backend access from phone browser:
    http://100.64.0.123:3000/health
```

---

### 3. stop-all.ps1

**Location:** `scripts\stop-all.ps1`  
**Requirements:** PowerShell 5.1+  
**Purpose:** Clean shutdown of all ForgeMind services

#### Shutdown Sequence

1. **Metro Processes**
   - Search: `node` processes with command line containing `@expo/cli` or `metro`
   - Action: Force stop all matches
   - Report: Count of stopped processes

2. **Flask AI Processes**
   - Search: `python` processes with command line containing `api.py` or `forgemind-ai`
   - Action: Force stop all matches
   - Report: Count of stopped processes

3. **Backend Processes**
   - Search: `node` processes with command line containing `forgemind-backend`
   - Action: Force stop all matches
   - Report: Count of stopped processes

4. **PostgreSQL**
   - Action: **Leave running** (database is left active)

#### Output Example

```
Stopping ForgeMind services...

▶ Stopping Metro...
✓ Stopped 1 Metro process(es)
▶ Stopping Flask AI...
✓ Stopped 1 Flask process(es)
▶ Stopping backend...
✓ Stopped 1 backend process(es)

All services stopped (PostgreSQL left running)
```

---

## Integration Points

### Kiro AI Agent Integration

The "arise" system is integrated into the Kiro AI agent via a workspace rule:

```markdown
# ForgeMind start and stop phrases

When the user's message is "arise" or contains the word "arise":

1. Run: powershell -ExecutionPolicy Bypass -File "forgemind-mobile\scripts\start-all.ps1"

2. Then run: powershell -ExecutionPolicy Bypass -File "forgemind-mobile\scripts\check-services.ps1"

3. Report the real UP or DOWN result for backend, Flask and Metro,
   and print the exp:// link and the backend health link.

Never claim success without running the commands and showing their output.

When the user's message is "rest": run forgemind-mobile\scripts\stop-all.ps1
and confirm ports 3000, 5000 and 8081 are free.
```

This allows natural language triggering:
- User says: "arise"
- Agent executes: Full startup sequence + verification
- User says: "rest"
- Agent executes: Graceful shutdown

---

## Networking Architecture

### Tailscale Configuration

**Primary Mode:** Tailscale VPN (secure, remote-friendly)

- Metro bundler binds to Tailscale IP (e.g., `100.64.0.123:8081`)
- Backend and Flask bind to `0.0.0.0` (all interfaces)
- Firewall rules scope to Tailscale IP range
- Mobile device connects via Tailscale with Wi-Fi disabled

**Advantages:**
- Works over cellular networks
- No local network configuration required
- Encrypted end-to-end
- Works from anywhere

**Fallback Mode:** LAN IP

- Used if Tailscale not installed or not connected
- Metro binds to LAN DHCP address
- **Warning:** Firewall rules scoped to Tailscale may block LAN access

### Port Allocation

| Port | Service | Binding | Access Scope |
|------|---------|---------|--------------|
| 3000 | Backend | 0.0.0.0 | Tailscale + Local |
| 5000 | Flask AI | 0.0.0.0 | Tailscale + Local |
| 8081 | Metro | Tailscale IP or LAN IP | Remote via Tailscale |
| 5432 | PostgreSQL | 127.0.0.1 | Local only |

---

## Technology Stack

### Backend (forgemind-backend)

**Runtime:** Node.js 20+  
**Framework:** Express 4.19.2  
**Language:** TypeScript 5.5.3  
**Database:** PostgreSQL (via `pg` 8.12.0)  
**Key Features:**
- User authentication (bcryptjs)
- File uploads (multer)
- Image processing (jpeg-js, pngjs)
- Database migrations (node-pg-migrate)
- CORS support

**Entry Point:** `npm start` → `node dist/index.js`

### Flask AI (forgemind-ai)

**Runtime:** Python 3.14.7  
**Framework:** Flask 3.1.3  
**Key Dependencies:**
- **ML/AI:** scikit-learn 1.9.1, torch 2.6.0, transformers 4.48.3
- **Computer Vision:** mediapipe 0.10.20, Pillow 11.1.0
- **Data:** numpy 2.5.3, pandas 3.0.6, scipy 1.15.2

**Entry Point:** `.venv/Scripts/python.exe src/api.py`

### Mobile (forgemind-mobile)

**Framework:** Expo 58.0.17  
**Runtime:** React Native 0.88.0, React 19.3.0  
**Navigation:** React Navigation 7  
**3D Rendering:** Three.js 0.170.0 + React Three Fiber  
**Key Features:**
- Camera access (expo-camera)
- Image picking (expo-image-picker)
- QR code generation
- 3D model rendering
- Cross-platform (iOS, Android, Web)

**Entry Point:** `npx expo start --clear` (Metro bundler)

---

## Log Management

### Log File Structure

```
forgemind-mobile/logs/
├── last-run.txt          # Full transcript of most recent startup
├── backend-out.log       # Backend stdout
├── backend-err.log       # Backend stderr
├── flask-out.log         # Flask stdout
├── flask-err.log         # Flask stderr
├── metro-out.log         # Metro stdout
└── metro-err.log         # Metro stderr
```

### Log Rotation

- **Strategy:** Overwrite on each startup
- **Preservation:** `last-run.txt` contains full startup transcript
- **Access:** Logs referenced in health check output for quick troubleshooting

### Health Check References

When a service reports DOWN, the output directs to the error log:

```
Backend:  DOWN (not responding)  (logs\backend-err.log)
```

---

## Security Considerations

### Administrator Privileges

**Requirement:** `start-all.ps1` requires elevation  
**Reason:** Windows firewall rule verification, service management

**Behavior:**
- Auto-detects non-admin execution
- Re-launches with `RunAs` elevation prompt
- Preserves parameters and log output

### Firewall Rules

**Expected Rules:**
- `ForgeMind-Backend-3000`: Allow inbound TCP 3000 scoped to Tailscale
- `ForgeMind-Metro-8081`: Allow inbound TCP 8081 scoped to Tailscale

**Verification:** `check-services.ps1` reports rule status

### Network Security

- **PostgreSQL:** Bound to 127.0.0.1 (local only, not exposed)
- **Backend/Flask:** Accept from Tailscale and localhost
- **Metro:** Bound to Tailscale IP (remote access via VPN only)
- **Authentication:** Tailscale provides device authentication layer

---

## Troubleshooting Guide

### Service Won't Start

**Symptom:** Service reports DOWN after startup

**Diagnosis:**
1. Check error log referenced in health check output
2. Common issues:
   - **Backend:** `.env` file missing, database connection failed
   - **Flask:** `.venv` not created, missing dependencies
   - **Metro:** Port 8081 already in use, network interface unavailable

**Resolution:**
```powershell
# View error log
Get-Content forgemind-mobile\logs\backend-err.log

# For Flask venv issues:
cd forgemind-ai
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt

# For backend .env issues:
cd forgemind-backend
Copy-Item .env.example .env
# Edit .env with proper database credentials
```

### Port Already in Use

**Symptom:** "Port 3000/5000/8081 already in use"

**Diagnosis:** `start-all.ps1` should auto-kill, but may fail if process holds lock

**Resolution:**
```powershell
# Manual port cleanup
Get-NetTCPConnection -LocalPort 3000 -State Listen | ForEach-Object {
    Stop-Process -Id $_.OwningProcess -Force
}

# Or use stop-all.ps1
.\scripts\stop-all.ps1
```

### Tailscale Not Connected

**Symptom:** Warning "Using LAN IP instead of Tailscale"

**Diagnosis:** Tailscale not installed or not signed in

**Resolution:**
```powershell
# Check Tailscale status
tailscale status

# If not signed in:
tailscale up

# Get IP address
tailscale ip -4
```

### Health Check Times Out

**Symptom:** Service reports DOWN with "not responding"

**Diagnosis:** Service may still be initializing or crashed

**Resolution:**
```powershell
# Wait longer and retry
.\scripts\check-services.ps1

# Check if process still running
Get-Process -Name node, python

# Check logs for crash/error
Get-Content forgemind-mobile\logs\*-err.log
```

---

## Usage Scenarios

### 1. Daily Development Startup

```powershell
# Start everything
powershell -ExecutionPolicy Bypass -File "forgemind-mobile\scripts\start-all.ps1"

# Verify status
powershell -ExecutionPolicy Bypass -File "forgemind-mobile\scripts\check-services.ps1"

# Connect from phone:
# 1. Open Expo Go
# 2. Enter: exp://100.64.0.123:8081
```

### 2. Kiro AI Agent Voice Command

```
User: "arise"
Agent: Executes startup sequence, reports status with URLs
```

### 3. Quick Shutdown

```powershell
# Stop all services
.\scripts\stop-all.ps1

# Or via Kiro:
User: "rest"
```

### 4. Status Check Mid-Session

```powershell
# Verify all services healthy
.\scripts\check-services.ps1
```

---

## Future Enhancements

### Potential Improvements

1. **Service Recovery**
   - Automatic restart on crash detection
   - Configurable retry limits
   - Notification on repeated failures

2. **Port Configuration**
   - Environment-based port selection
   - Dynamic port allocation
   - Conflict detection before startup

3. **Log Aggregation**
   - Centralized log viewer
   - Real-time streaming
   - Error pattern detection

4. **Health Check Enhancements**
   - Configurable timeout/retry
   - Database connection verification
   - Dependency graph validation

5. **Monitoring Integration**
   - Prometheus metrics endpoint
   - Alert notifications
   - Performance tracking

6. **Development Profiles**
   - Minimal mode (backend only)
   - Full mode (all services)
   - Testing mode (mock services)

---

## Dependencies

### System Requirements

- **OS:** Windows 10/11
- **PowerShell:** 5.1 or later
- **Administrator:** Required for startup script
- **Tailscale:** Recommended (LAN fallback available)

### Service Dependencies

- **PostgreSQL:** Must be installed as Windows service
- **Node.js:** Version 20+
- **Python:** Version 3.14.7 with venv support
- **NPM Packages:** `npm install` in backend and mobile directories
- **Python Packages:** `pip install -r requirements.txt` in Flask directory

### Network Dependencies

- Tailscale installed and signed in (optional but recommended)
- Firewall rules configured for ports 3000, 8081
- No conflicting services on ports 3000, 5000, 8081, 5432

---

## Maintenance

### Regular Tasks

**Weekly:**
- Review error logs for recurring issues
- Update dependencies (npm, pip)
- Verify firewall rules still active

**Monthly:**
- Archive old logs
- Review Tailscale connection stability
- Test fallback to LAN IP mode

**Quarterly:**
- Update Node.js, Python runtimes
- Review and optimize startup sequence
- Update health check thresholds

---

## Conclusion

The "arise" automation system provides a robust, single-command solution for managing the complete ForgeMind development stack. Its comprehensive health verification, automatic conflict resolution, and integration with Tailscale networking make it suitable for both local and remote development workflows.

**Key Strengths:**
- ✓ Zero-configuration startup after initial setup
- ✓ Intelligent network fallback (Tailscale → LAN)
- ✓ Comprehensive health verification
- ✓ Clear troubleshooting guidance via log references
- ✓ Natural language integration via Kiro AI agent

**Recommended Use Cases:**
- Daily development session startup
- Remote development via Tailscale
- Automated testing environment setup
- Demo/presentation preparation

---

**Document Version:** 1.0  
**Last Updated:** November 2, 2026  
**Maintainer:** ForgeMind Development Team
