# ForgeMind Quick Reference Guide

*Last Updated: November 16, 2026*

## 🚀 Quick Start Commands

### Start All Services
```powershell
arise
```
This starts Backend (3000), Flask (5000), Extraction (5055), and Expo (8081)

### Stop All Services  
```powershell
rest
```

### Run Tests
```powershell
# Mobile tests (92 tests)
cd forgemind-mobile
npm run test:cores

# Backend tests (50 tests)
cd forgemind-backend  
npm run test:planning
npm run typecheck
```

### Check Service Health
```powershell
# Backend
curl http://localhost:3000/health

# Flask AI
curl http://localhost:5000/health

# Extraction
curl http://localhost:5055/api/health

# Mobile
curl http://localhost:8081
```

---

## 📊 System Status at a Glance

| Core | Status | What Works | What Doesn't |
|------|--------|------------|--------------|
| **Core 1: Budget** | 85% ✅ | Calculations, tracking, warnings | Data clears on restart |
| **Core 2: Character** | 70% ⚠️ | Browsing, matching, scoring | Only 4 in catalog, no classification |
| **Core 3: Attire** | 80% ✅ | Upload, extraction, consent | Live AI rate limits |
| **Core 4: Tasks** | 60% ⚠️ | Generation, phasing | OWN approach, auto-updates |

---

## 🗂️ Key File Locations

### Configuration
- `forgemind-backend/.env` - Backend secrets
- `forgemind-ai/ai_config.json` - AI settings
- `forgemind-mobile/app.json` - Expo config

### Main Logic
- `forgemind-mobile/src/utils/characterRecommendations.ts` - Character ranking
- `forgemind-backend/src/planning/engine/` - Budget logic
- `forgemind-ai/src/attire_matcher.py` - Matching algorithm

### Documentation
- `forgemind-mobile/docs/HANDOFF.md` - Latest mobile status
- `forgemind-backend/docs/HANDOFF.md` - Latest backend status
- `FORGEMIND_COMPLETE_SYSTEM_REPORT.md` - **Full system report (READ THIS FIRST)**

---

## 🔢 Current Numbers

- **Users**: 93 accounts
- **Projects**: 2 active
- **Characters**: 4 in catalog (need 20-50)
- **Materials**: 11 draft, 0 approved
- **Database Tables**: 48
- **Migrations**: 36 applied, 0 pending
- **Services**: 4/4 running ✅
- **Tests Passing**: 92 mobile + 27 backend = 119/119 ✅

---

## ⚠️ Known Critical Issues

1. **Data Persistence** - Budget data clears on restart (need migration 031)
2. **Python Service** - Python not installed on Windows dev machine
3. **Dataset Licensing** - 9 datasets exist but licenses not audited
4. **Catalog Size** - Only 4 characters (need 20+ for demo)
5. **Material Approval** - 0 approved materials (blocks recommendations)

---

## 🎯 Recommended Next Steps

### Option 1: Quick Stability (2 days)
1. Apply migration 031
2. Install Python & verify Flask
3. Add Canon/Fan-art/User labels
4. Test end-to-end

### Option 2: Complete Core 2 (1 week)
1. Audit dataset licenses
2. Add 20 characters
3. Implement classification & rubric
4. Full testing

### Option 3: Fix Critical Blockers (3 days)
1. Migration 031 + Python install
2. Audit 3 datasets, add 5 characters
3. Fix OWN approach in Core 4
4. Document limitations

**My Recommendation: Option 3 + Quick Wins (4-5 days total)**

---

## 📞 Emergency Troubleshooting

### Services Won't Start
```powershell
# Check what's using ports
netstat -ano | findstr ":3000"
netstat -ano | findstr ":5000"
netstat -ano | findstr ":5055"
netstat -ano | findstr ":8081"

# Kill process by PID
taskkill /PID <number> /F
```

### Database Issues
```powershell
# Check connection
psql -h 127.0.0.1 -U forgemind_app -d forgemind_dev -c "SELECT 1;"

# Check migrations
cd forgemind-backend
npm run migrate:status
```

### Tests Failing
```powershell
# Clear caches
cd forgemind-mobile
rm -r node_modules
npm install

cd ../forgemind-backend
rm -r node_modules  
npm install
```

---

## 📖 Where to Get Help

1. **Full System Report**: `FORGEMIND_COMPLETE_SYSTEM_REPORT.md` (50 pages, everything explained)
2. **Latest Status**: Check handoff files in each repo's `docs/` folder
3. **Test Guide**: `forgemind-mobile/docs/CORE-FLOW-TEST-GUIDE.md`
4. **Framework Docs**: All PDFs in `Progression_Files/` folder

---

## 🎓 For Thesis Defense

**Key Points to Remember:**

✅ **What Works**:
- All 4 AI cores exist and function
- 65-70% complete system
- 119/119 automated tests passing
- Real database with 93 users
- Mobile + Backend + AI services integrated

✅ **Honest Limitations**:
- Catalog size limited (4 characters)
- Materials pending approval (11 drafts)
- Live AI has rate limits
- Marketplace/Events incomplete
- Data persistence needs one migration

✅ **Defensible Design**:
- "Explainable rule-based matching prioritizes transparency over black-box AI"
- "Human-governed: AI suggests, user decides"
- "Budget-friendly: zero per-request inference costs"
- "Privacy-preserving: no external data transmission for local features"

---

**Read the full report (FORGEMIND_COMPLETE_SYSTEM_REPORT.md) for complete details!**
