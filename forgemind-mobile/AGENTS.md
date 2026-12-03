# Expo documentation

Read the exact versioned docs matching the INSTALLED Expo version in package.json before writing any code. Current installed version: Expo 58.

Versioned docs: https://docs.expo.dev/versions/v58.0.0/

## Permanent platform requirement

ForgeMind must support both Android and iOS. Preserve the existing Android implementation and use the shared Expo/React Native architecture. Windows development and Android Expo Go testing are the owner's current setup; Android or browser acceptance is not evidence of iPhone acceptance.

Consider both native platforms when changing UI, navigation, image/audio handling, permissions or dependencies. Record actual device acceptance separately. See `docs/IOS-COMPATIBILITY-AUDIT.md`; its proposed iOS/package/configuration changes await owner review and are not implementation authorization.
