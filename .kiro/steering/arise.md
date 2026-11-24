---
inclusion: always
---

# ForgeMind start and stop phrases

When the user's message is "arise" or contains the word "arise":

1. Run: powershell -ExecutionPolicy Bypass -File "forgemind-mobile\scripts\start-all.ps1"

2. Then run: powershell -ExecutionPolicy Bypass -File "forgemind-mobile\scripts\check-services.ps1"

3. Report the real UP or DOWN result for backend, Flask and Metro,
   and print the exp:// link and the backend health link.

Never claim success without running the commands and showing their output.

When the user's message is "rest": run forgemind-mobile\scripts\stop-all.ps1
and confirm ports 3000, 5000 and 8081 are free.
