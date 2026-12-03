# ForgeMind — iOS compatibility audit

**2026-11-10 — inspection only; implementation awaits review.**

**Permanent platform requirement: ForgeMind must support both Android and iOS.** Windows development and Android/Expo Go testing remain supported. Android acceptance does not establish iPhone acceptance, and an iOS change must not remove or regress Android functionality.

The existing Expo/React Native architecture is suitable for pursuing both platforms. No rewrite or replacement navigator is indicated. **The current app is not yet certified to run correctly on iPhone.** Native dependency alignment, shared native image/audio issues, permission configuration and actual iPhone testing remain necessary.

No package was installed/upgraded, no application/build configuration was changed, and no native build, prebuild, signing, service action, database action or migration was performed. Migration 031 remains unapplied.

## 1. Inspected baseline

Read `package.json`, `package-lock.json`, `app.json`, `metro.config.js`, installed package metadata, the installed Expo native-module version map, relevant plugin/podspec source and application platform branches. [Dependency/configuration inventory](evidence/ios-compatibility-inventory.json) records all 31 direct dependencies, actual installed versions, native Apple evidence, SDK comparisons and configuration-file hashes. Environment files, credentials and private records are not included.

| Item | Actual local finding |
|---|---|
| Expo | Declared `^58.0.17`; installed **58.0.17**. |
| React Native | Declared/installed **0.88.0**. |
| React / React DOM | Declared/installed **19.3.0**. |
| App configuration | `app.json`; no `app.config.js`, `.ts` or `.json` alternative found. |
| EAS | **No `eas.json`**. No app-level EAS project ID/profile configured in the inspected app config. |
| Native projects | No app-level `ios/` or `android/` directory. This is consistent with generated native projects, not evidence that iOS is unsupported. |
| Development client | `expo-dev-client` is not installed. Current workflow is Expo Go. |
| iOS settings | Only `ios.supportsTablet: true` is explicitly set. No explicit bundle identifier, build number, purpose strings, transport/local-network exceptions, privacy manifest configuration, associated domains or custom URL scheme. |
| Shared settings | Portrait orientation, light UI, common icon and splash. These are not Android-only. |
| Android settings | Adaptive/monochrome icons and `predictiveBackGestureEnabled: false`; preserve them. No Android package identifier is explicitly set either. |
| Config plugins | Date picker, sharing, asset bundling, status bar and audio. Camera/image-picker are installed but not explicitly listed. |
| 3D bundling | Metro recognizes `.glb`; shared `expo-asset` entries exist; native Canvas/controls loader exists. |
| Native minimum | Installed `expo/Expo.podspec` and `expo-modules-core/ExpoModulesCore.podspec` declare **iOS 16.4**. This is a local lower-bound indication, not a verified final deployment target; the resolved native build and other requirements must be checked. |

The installed Expo package's `bundledNativeModules.json` agrees with the inspected SDK-managed direct dependency versions **except `expo-audio`**: installed/declared `57.0.5` / `~57.0.5`, while the local SDK map expects **`~58.0.10`**. This is a native ABI/API compatibility warning for both platforms, not proof that every currently working Android screen is broken. No automatic fix was run. Public documentation and the actual iPhone Expo Go SDK support must be checked when testing; no available App Store Expo Go version was assumed from these package numbers.

## 2. Features with an iOS-compatible foundation

“Compatible foundation” means the library/native implementation or portable source exists. It does **not** mean these app features have passed iPhone runtime acceptance.

| Feature | Reviewed foundation | iPhone acceptance needed |
|---|---|---|
| Project forms, dashboard, components, task/budget display | React Native UI and existing shared business logic. No Android-exclusive implementation required for the main flow. | Safe areas, fonts, scrolling, keyboard, modal stacking and persistence. |
| Navigation | React Navigation native stack/bottom tabs, native screens and safe-area context support Apple platforms. Task 04C web linking is explicitly web-only. | Native Back/swipe gestures, tab return state, brief Save without duplicate overviews and modal dismissal. |
| Account-scoped storage | AsyncStorage includes an iOS directory/podspec and privacy manifest. | Relaunch, account switching, device storage failures and expected device-local behavior. |
| API calls, chat, marketplace and inventory | Shared networking services and native multipart photo branches. | Real iPhone session handling, connectivity, MIME/content validation and interruptions. |
| Gallery and camera | Expo ImagePicker has an Apple module; Expo Camera has an Apple implementation for the meetup QR scanner. Native camera buttons are not restricted to Android. | Photos privacy choices, camera denial, iCloud assets, capture, cancellation and HEIC/orientation. |
| Date/time and sliders | Installed date picker and slider have iOS native source/podspecs; `TimePickerInput` is shared React Native UI. | Spinner presentation, closing/dismissal, min/max dates and accessibility. |
| Sharing/cards/QR display | Expo Sharing and view-shot have Apple support; QR rendering uses SVG. | Captured images, share-sheet cancellation and iPad presentation. |
| Voice recording | Expo Audio includes an Apple module and recording-permission code. | **Resolve version/API findings first**, then test recording, silent mode, interruption and cleanup. |
| 3D preview | `threeRuntime.native.ts` exports Fiber/Drei native adapters; Expo GL/Asset have Apple support. | Asset loading, memory, rendering, gestures and scroll interaction on real hardware; browser/Android evidence is insufficient. |

No trained AI capability or iOS compatibility is inferred from installed libraries. Existing unsupported/incomplete app features remain unsupported/incomplete on both platforms.

## 3. Installed dependencies and Apple support

The inventory covers every direct dependency. Main native groups:

| Dependency/group | Installed | Local Apple evidence / assessment |
|---|---|---|
| `expo` | 58.0.17 | Apple module, iOS source and podspec. |
| `expo-asset`, `expo-constants` | 58.0.18 / 58.0.13 | Apple module declarations and iOS source. |
| `expo-image-picker`, `expo-camera` | 58.0.10 / 58.0.12 | Apple modules, native source and permission plugins. |
| `expo-audio` | **57.0.5** | Apple source exists, but **mismatches the installed Expo SDK map**. |
| `expo-file-system` | 58.0.10 | Apple module/native source/privacy manifest; legacy root API use needs correction. |
| `expo-gl` | 58.0.3 | Apple module and `ExpoGL.podspec`; real GPU acceptance required. |
| `expo-sharing`, `expo-status-bar` | 58.0.20 / 58.0.4 | Apple module/native source. |
| AsyncStorage | 2.2.0 | `RNCAsyncStorage.podspec`, iOS source and privacy manifest. |
| Date picker / slider | 9.2.1 / 5.2.1 | iOS directories and podspecs. |
| Screens / safe-area context | 4.30.0 / 5.10.1 | iOS directories and podspecs. |
| SVG / view-shot | 15.16.0 / 6.1.1 | Apple/native podspecs; QR and capture depend on these. |
| WebView | 14.0.1 | iOS source/podspec installed; no application import found in the searched `src` tree. Do not add capabilities solely because it is installed. |
| React Navigation packages | native 7.4.0; bottom-tabs/native-stack 7.19.0 | JavaScript navigation built on the installed native dependencies. |
| Three/Fiber/Drei | 0.170.0 / 9.8.1 / 10.7.8 | Primarily JS; the app uses native adapters plus Expo GL/Asset. Compatibility is not established by podspec inspection alone. |
| QR SVG, vector icons, Metro runtime | 6.3.26 / 15.1.1 / 58.0.15 | JS/assets or supported underlying native packages; no separate Android-only module identified. |
| React/DOM/react-native-web | 19.3.0 / 19.3.0 / 0.21.4 | React is shared; DOM/web packages serve web and are not an iOS rendering backend. |

`patches/three-stdlib+2.36.1.patch` changes JS OrbitControls touch handling in CJS/ESM builds. Preserve and validate it on both phones; it is not an Android native patch. Package support evidence is not a CocoaPods link/build test or a New Architecture compatibility certification.

## 4. Source issues to review before iOS acceptance

| Priority | Source / finding | Impact and proposed future work — not implemented |
|---|---|---|
| High | `package.json`: Expo Audio 57 versus SDK-expected 58. | Review a targeted SDK-compatible alignment and regression-test **both** platforms. Do not blindly upgrade all packages or assume changing JS updates Expo Go's native binary. |
| High | `PlanningBriefScreen.tsx:119–145`: oversized-image path uses `document.createElement` and canvas without a web-only branch. | Browser DOM resizing cannot execute in React Native on either phone. It is caught by the current error handler; this does not prove a whole-app crash. Propose approved cross-platform processing later, preserving image consent and Android behavior. |
| High | `PlanningBriefScreen.tsx:107`, `NewBriefScreen.tsx:60`: native image MIME is hardcoded to JPEG. | An iPhone asset may not actually be JPEG. Labelling bytes does not convert them. Validate actual encoding/output and JPEG/PNG/WebP limits; handle HEIC/AVIF, orientation and iCloud-backed images explicitly. Expo documents original-format picker behavior, including HEIC. [ImagePicker documentation](https://docs.expo.dev/versions/latest/sdk/imagepicker/). |
| High | `VoiceEntryScreen.tsx:251–252`: calls `getInfoAsync` from the root `expo-file-system` module. | Installed `src/legacyWarnings.ts` explicitly throws for this export. The screen catches errors and falls back to typed entry. Review a supported file API/explicit legacy import after approval; this affects Android too. |
| High | `BlenderGarmentLoader.tsx:34`: a dev callback checks only `typeof window` before `window.dispatchEvent(new CustomEvent(...))`. | React Native can have `window` without browser event APIs. This is a conditional native development failure risk, distinct from the already guarded V2 scene listener. Requires a reviewed guard and phone reproduction, not an assumption that every garment load currently crashes. |
| Medium | `DateInput.tsx:59,135`: Android auto-closes; iOS uses a spinner and remains open until dismissed. | Explicit iOS Done/close UI is not present in this component. Verify dismissal/scrolling and decide the intended iOS UX. Do not remove the Android close behavior. |
| Medium | `PhotoUploadSection.tsx:66–86`: requests library permission, then may launch the camera without a separate explicit camera-permission request. | Verify camera permission behavior/error feedback on both platforms. `ItemConfirmationScreen` already distinguishes camera and library requests. |
| Medium | `InviteMeetupDetailScreen.tsx:47–49`: Copy code only invokes `navigator.clipboard`; the comment's native fallback is not implemented. | Native copy behavior is not established for Android or iOS. Existing native `Share.share` is separate. Document/fix only after review. |
| Medium | `ShareableCardScreen.tsx` Save-to-gallery action captures an image and displays a message; it does not write to the Photos library. | Do not describe capture as verified gallery saving on iPhone. Sharing is separate and needs actual acceptance; direct Photos save would be new work/configuration. |

`NewBriefScreen` contains a similar browser-only resize helper, but its image-picker helper is not currently exposed by that initial form. The reachable saved briefing is the active concern. The small-image briefing path uses Blob/FileReader; verify actual native file URI/blob behavior instead of assuming all FileReader usage is browser-only or guaranteed functional.

## 5. Android-only branches and iOS-specific code

Source search found no app-level `PermissionsAndroid`, `ToastAndroid`, custom Android activity/Java/Kotlin module or Android-only `BackHandler` implementation in `src`. Findings are scoped to the searched application source, not every transitive dependency.

- Android-only configuration: adaptive/monochrome icons and predictive-back setting in `app.json`.
- Android-only networking fallback: `apiBaseUrl.ts:99` uses emulator alias `10.0.2.2` only for Android. iOS must not inherit that address.
- Android-only date behavior: `DateInput` closes after selecting a date. iOS intentionally follows a different branch.
- Platform-specific styles exist in `TimePickerInput`; keyboard padding/offset branches exist for iOS in auth, registration, chat and other forms. A Courier/monospace choice and theme control top offset also distinguish iOS.
- Camera/recording controls generally use `Platform.OS !== 'web'`, which includes **both Android and iOS**; they are not Android-only.
- `threeRuntime.native.ts` is shared by both native platforms; no app `.ios.tsx` or `.android.tsx` split was found in the source-file search.
- Root web linking is web-only. Native stack navigation remains available on iOS, but custom URL/deep-link/universal-link support is not configured or accepted.

Existing Android code/configuration remains untouched. Shared native defects should receive shared fixes and paired regression testing, not an iOS fork that leaves Android broken.

## 6. iOS permissions and privacy configuration

The absence of explicit camera/image-picker entries in `app.json` does **not** prove their usage strings will be absent. Installed `@expo/prebuild-config/build/plugins/withDefaultPlugins.js` lists both as automatic legacy plugins, and their installed plugins supply default permission strings. `expo-audio` is explicitly listed and supplies a microphone string. No generated Info.plist was produced, so the final native values are **unverified**.

After approval, choose intentional, feature-specific strings and inspect the generated artifact; Expo Go's own prompts are not proof of ForgeMind's standalone permission configuration. [Expo development-build distinction](https://docs.expo.dev/develop/development-builds/introduction/).

| Permission/configuration | Actual use / review requirement |
|---|---|
| `NSCameraUsageDescription` | Reference/item/listing capture and QR meetup scanner. Request only at the action that needs it; exercise denial/revocation. |
| `NSPhotoLibraryUsageDescription` | Photo/library APIs where access is required. Handle selected/limited library access, denial, cancellation and iCloud downloads. Picker-specific requirements depend on the selected API/options; do not require broad library access unnecessarily. |
| `NSMicrophoneUsageDescription` | Voice recording is present. Review audio SDK alignment and recording errors before acceptance. Do not blanket-disable microphone permission in shared plugins and break Android recording. [Expo Audio configuration](https://docs.expo.dev/versions/latest/sdk/audio/). |
| `NSPhotoLibraryAddUsageDescription` | Review only if direct Photos-library saving is actually implemented. The current share-sheet/capture behavior is not such an implementation. |
| `NSLocalNetworkUsageDescription` | Development iPhone access to the Windows-hosted backend/extraction service needs local-network privacy review and an explanation in ForgeMind's generated build. Add Bonjour service declarations only for actual service discovery, not simply because HTTP is used. [Apple local-network guidance](https://developer.apple.com/documentation/technotes/tn3179-understanding-local-network-privacy). |
| App Transport Security | HTTP LAN endpoints and HTTPS production endpoints must be tested separately. Prefer HTTPS for release. Review narrowly scoped development/local-network transport settings if needed; do not disable transport security globally as a shortcut. [Apple transport security](https://developer.apple.com/documentation/security/preventing-insecure-network-connections). |
| Privacy manifests | Dependencies already contain manifests, including RN, AsyncStorage and FileSystem. No app-level manifest configuration is present. Review aggregated required-reason APIs and actual declared use in the built binary; do not copy unrelated reasons. [Expo privacy manifests](https://docs.expo.dev/guides/apple-privacy/). |
| App Store disclosures | Verify the privacy policy, App Privacy answers and actual account/photo/audio/backend/provider data handling. App Store account-creation rules include in-app account deletion; existing deletion completeness is not established by this audit. No generic permission popup substitutes for these requirements. [Apple review guidelines](https://developer.apple.com/app-store/review/guidelines/). |

Local/Gemini image-consent choices remain a separate application gate from OS camera/Photos/microphone permission. Do not auto-upload an image just because the OS allowed picking it. No new tracking, background audio, push, Photos-save or associated-domain capability is authorized by this audit.

## 7. Windows development, networking, builds and signing

| Stage | Safest existing-architecture route | Requirements / limits |
|---|---|---|
| First iPhone smoke test | Continue Metro on Windows and use compatible **iPhone Expo Go**, with a real iPhone on a reachable network. | No personal Apple signing setup for running inside Expo Go. Confirm its supported SDK/native modules first; package metadata alone does not establish this match. |
| Native configuration acceptance | After review, create a ForgeMind development build through Expo/EAS cloud tooling. | Windows can initiate cloud iOS builds; the build compiles on remote macOS. This would require approved EAS/app identity/profile setup and, for the recommended physical-device cloud distribution, Apple signing/team provisioning. No setup has been performed. |
| Local iOS compile/simulator | Use a Mac with Xcode and compatible Apple tooling if later available. | Windows cannot run Xcode/iOS Simulator or complete a local native iOS build. `npm run ios` currently runs `expo start --ios`; it does not provide a Windows iOS compiler. [Expo iOS Simulator](https://docs.expo.dev/workflow/ios-simulator/). |
| Internal physical-device build | EAS internal/ad hoc distribution after approval. | Choose a stable bundle identifier, Expo project and build profile; arrange Apple certificates/provisioning and register the tester's device/UDID for ad hoc distribution. Developer Mode may be required for these builds. [Internal distribution](https://docs.expo.dev/build/internal-distribution/), [Developer Mode](https://docs.expo.dev/guides/ios-developer-mode/). |
| TestFlight/App Store | Later signed release build and App Store Connect distribution. | Apple Developer Program/team access, identifiers/certificates/profiles, version/build numbers, privacy answers, assets, review access and actual iPhone acceptance. Do not share signing credentials in chat or commit them. [Expo build/signing setup](https://docs.expo.dev/build/setup/). |

Expo documents cloud development builds from any operating system. This permits keeping the Windows computer and the current shared Expo codebase; it does not turn an Android APK into an iPhone app. Simulator builds do not install on physical iPhones, and Expo Go is not a release binary. [Expo development-build options](https://docs.expo.dev/develop/development-builds/introduction/).

For LAN development, `apiBaseUrl.ts` already uses a usable Metro host for either native platform. Its no-host iOS fallback is `localhost`, which is the iPhone itself on a physical device, not the Windows backend. A standalone build cannot rely on Metro host metadata; plan an explicit reachable API URL. `ReferenceExtractionService` requires an explicit native extraction endpoint and does not adapt a loopback URL automatically. The extraction config's bind-host value is not proof of an actual running service's bind address. No environment values or service/firewall settings were changed or probed.

The iPhone must reach **both** backend and extraction endpoints when those features are tested. A Metro tunnel alone does not tunnel those separate services. Test local-network permission, HTTP transport policy, Wi-Fi reachability and offline errors; use appropriate HTTPS endpoints for release.

`supportsTablet: true` also implies an iPad review/testing decision: portrait layout, presentation, share-sheet behavior and target requirements need examination. The final minimum OS/Xcode/build image must be resolved from the approved SDK/build combination, not guessed from a single dependency podspec.

## 8. Required actual iPhone acceptance — all NOT RUN

Record iPhone model, iOS version, Expo Go or signed-build version, app revision, font scale and network. Run the Android checklist as well after every shared native fix.

- Launch/sign-in/account switching; safe areas, notch/home indicator and status bar.
- Home/project selection, long title and large peso values, creation, briefing, Save/reopen and account-scoped persistence.
- Native Back/header Back, iOS edge swipe, tabs and nested modals; cancellation must not save or send.
- Component edit/add/remove/confirm, keyboard opening/dismissal, multiline scrolling, fixed modal actions and larger text.
- Date spinner selection/min/max/dismissal; time controls and timezone/date retention.
- Image-picker Cancel, limited/denied/revoked Photos access, camera permission/capture, small JPEG/PNG, HEIC, large/rotated and iCloud-only assets. Confirm real bytes/MIME and useful failures.
- Ask/remembered image consent, Decline/manual entry, learning checkbox presentation and per-send Gemini consent. Real analysis sends require a separately authorized test; UI inspection alone does not establish service accuracy or retention.
- Backend/extraction reachability, unavailable network, suspended/resumed app, chat input and session refresh.
- Audio permission, recording/stop/interruption and typed fallback after the identified SDK/filesystem issues are resolved; microphone indicator stops when expected.
- 3D GLB load, controls, outfit/tint changes, memory/performance, dev event guards and scrolling around the viewer.
- QR camera scanner/manual alternative; native sharing/capture; invite copy feedback and cancellation.
- Relaunch, device restart and storage behavior; TestFlight/development-build permission strings separately from Expo Go.

Neither an Android pass, a web viewport, nor a successful future iOS bundle export counts as these device results.

## 9. Recommended phased plan — review required

1. **Keep the current Android implementation and shared Expo architecture.** Treat this audit and existing Android results as the baseline; obtain access to an actual iPhone and confirm Expo Go/SDK compatibility.
2. Review a small shared-native repair scope: targeted audio version alignment; native-safe image handling with real MIME validation; supported audio file access; browser-event guards; date/camera/copy UX. Approve each dependency/configuration change before making it. Run existing regressions and paired Android/iPhone checks.
3. Review app identity, intentional permission strings, LAN/HTTPS behavior and iPad scope. Configure development builds only after approval; inspect generated Info.plist, capabilities and privacy manifests. Preserve Android plugin behavior and rebuild both native clients where their native dependencies change.
4. Use cloud iOS builds from Windows for the approved ForgeMind client, test on a registered iPhone, then consider TestFlight/release preparation. Use a Mac only where local Xcode/simulator/native diagnostics are needed; do not rebuild ForgeMind as a separate iOS application.
5. Record actual acceptance per platform before describing a feature as supported in release. Browser history acceptance remains web-specific; native navigation has its own device checks.

## 10. Audit limits and stop point

This was a source/configuration/installed-metadata audit with official documentation review. No packages, configuration, application source, environment values, credentials or services were changed. No Expo prebuild/config-generation, EAS login/build, CocoaPods/Xcode action, phone access, photo/audio request or backend/database call was made. No new runtime/test/typecheck success is claimed; Task 04C's historical 50-error baseline is not relabelled as a fresh audit run.

Documentation and permanent project guidance are the only edits. Native build support is reviewed, not executed. **Migration 031 remains unapplied. Wait for review before iOS-specific implementation or configuration changes.**
