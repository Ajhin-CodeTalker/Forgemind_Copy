import { useFonts } from 'expo-font';

/** Local Inter, loaded by shared primitives without changing the app shell. */
export function useComponentFont(): string | undefined {
  const [loaded] = useFonts({
    ForgeMindInter: require('../../assets/figma/foundations/InterVariable.ttf'),
  });
  // Keep native system fallback usable while loading or if font loading fails.
  return loaded ? 'ForgeMindInter' : undefined;
}
