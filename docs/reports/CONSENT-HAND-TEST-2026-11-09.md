# Consent hand test — web and real phone

[UNVERIFIED] No test below has been run on a live app. FLOW-2b stays awaiting acceptance. This is a plan, not proof. Use a synthetic fictional-art fixture only after testing is authorized. Do not send a personal photo.

[REVIEWED] Exact new control: tap Profile (bottom right), then use the AI image consent card above Body Representation. Its choices are Ask, Allowed and Declined. Existing cosplayer bottom tabs are Home, Characters, My Items, Marketplace and Profile. Home opens the Projects stack; use a saved brief that already reaches Reference components, because the separate project-ID/brief-ID issue was not fixed in this task.

## Setup — one action per line

1. PC: open Settings > Network & internet > Wi-Fi > Hardware properties.
2. PC: note the current IPv4 address for Wi-Fi.
3. Phone: connect to the same Wi-Fi.
4. Ask Alord before changing any app address or network/firewall setting.
5. After approval, set EXPO_PUBLIC_EXTRACTION_URL in forgemind-mobile/.env to http://<PC-Wi-Fi-IP>:5055.
6. Confirm the existing Python extraction service listens on 0.0.0.0:5055.
7. From forgemind-mobile, restart Metro with npx expo start --clear.
8. PC browser: open http://localhost:5055/api/health without an image.
9. Phone browser: open http://<PC-Wi-Fi-IP>:5055/api/health without an image.
10. If health fails, stop before image testing.
11. Ask Alord before any needed firewall/network change.
12. Web: open http://localhost:8081.
13. Phone: open the app in Expo Go from Metro's QR code.

## Tests — run EVERY numbered action on BOTH web and the real phone

1. Sign in to test account A.
2. Tap Profile, bottom right.
3. Find AI image consent above Body Representation.
4. Choose Ask.
5. Open a saved brief's Reference components > Check pieces with no existing saved review.
6. Verify that no POST to /api/extract-reference occurs before a choice.
7. Verify the full consent text and separate unticked learning checkbox.
8. Scroll the body at 320px width or the smallest phone display.
9. Verify Allow and continue and No, enter by hand stay visible below the scroll area.
10. Tap No, enter by hand.
11. Verify zero extraction uploads.
12. Add a piece through the existing manual-entry controls.
13. Return to Profile > AI image consent.
14. Verify the current choice is Declined.
15. Restart the app.
16. Verify that account A still shows Declined.
17. Open a fresh saved reference with no saved review.
18. Verify manual entry appears without an upload or another consent prompt.
19. Change Profile > AI image consent to Ask.
20. Open a fresh saved reference with no saved review.
21. Verify the consent prompt appears again without uploading.
22. Tap Allow and continue twice quickly.
23. Verify exactly one POST to /api/extract-reference.
24. Verify Profile > AI image consent shows Allowed.
25. Restart the app.
26. Open a fresh saved reference with no saved review.
27. Verify exactly one extraction upload without another consent prompt.
28. Sign in to test account B that has no prior saved choice.
29. Open a fresh saved reference with no saved review.
30. Verify account B is asked and does not inherit account A's Allowed choice.
31. Choose No, enter by hand.
32. Verify zero uploads for account B.
33. Change Profile > AI image consent to Ask.
34. Verify the next fresh-reference analysis asks again.
35. Check the learning checkbox without pressing a learning-save button.
36. Verify that checking alone does not submit labels or send another image.
37. Uncheck the learning checkbox.
38. Verify the note says this does not delete old labels.
39. Open the separate Describe with Gemini button on PlanningBriefScreen.
40. Verify the popup includes the fixed-instruction line and retry line, but no unconditional phone-copy line.
41. Verify the art-only checkbox and Send/Cancel buttons remain.
42. Cancel the Gemini popup.
43. Verify zero Gemini upload requests.
44. Open Gemini again.
45. Verify the per-send popup returns with art-only unticked.
46. Cancel again without sending.
47. Choose a synthetic image over 1 MB in the existing PlanningBriefScreen reference picker.
48. Record whether resizing succeeds on web.
49. Record whether resizing succeeds or crashes on the real phone.

[REVIEWED] Oversized-image source check only: PlanningBriefScreen.tsx uses document.createElement('img'), document.createElement('canvas'), canvas.toDataURL and FileReader. NewBriefScreen's unused pickImage also has browser APIs. Both picker files were left untouched. This is a known test risk, not repaired in the consent task.

[UNVERIFIED] Count only extraction/image POSTs for decline/allow claims, not unrelated auth/health requests. Observe request counts/status only; never log image bodies. Automated recording-stub output is at docs/consent-gate-tests.txt. It is not a live phone test. Existing saved reviews are loaded locally without re-uploading; use fresh unreviewed references for upload-count tests.
