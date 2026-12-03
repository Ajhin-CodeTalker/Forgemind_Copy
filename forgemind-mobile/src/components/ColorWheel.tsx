import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import Slider from '@react-native-community/slider';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';
import { colorFromWheel, wheelSize } from '../utils/colorWheel';
import { getColorName } from '../utils/colorNames';

export function ColorWheel({ color, onChange, onInteractionChange, onReset, onDone }: { color: string; onChange: (color: string) => void; onInteractionChange?: (active: boolean) => void; onReset?: () => void; onDone?: () => void }) {
  const { width } = useWindowDimensions();
  const size = wheelSize(width); const center = size / 2;
  const gradientId = `wheel${React.useId().replace(/[^a-z0-9]/gi, '')}`;
  const [point, setPoint] = useState({ x: center, y: center });
  const [brightness, setBrightness] = useState(1);
  const current = useRef({ brightness, onChange, onInteractionChange }); current.current = { brightness, onChange, onInteractionChange };
  useEffect(() => () => { current.current.onInteractionChange?.(false); }, []);
  const responder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: e => { current.current.onInteractionChange?.(true); const { locationX: x, locationY: y } = e.nativeEvent; setPoint({ x, y }); current.current.onChange(colorFromWheel(x, y, size, current.current.brightness)); },
    onPanResponderMove: e => { const { locationX: x, locationY: y } = e.nativeEvent; setPoint({ x, y }); current.current.onChange(colorFromWheel(x, y, size, current.current.brightness)); },
    onPanResponderRelease: () => current.current.onInteractionChange?.(false),
    onPanResponderTerminate: () => current.current.onInteractionChange?.(false),
  }), [size]);
  return <View style={{ gap: 8, alignItems: 'flex-start', maxWidth: '100%' }}>
    <View accessibilityLabel="Color wheel" {...responder.panHandlers} style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Defs><RadialGradient id={gradientId}><Stop offset="0" stopColor={colorFromWheel(center, center, size, brightness)} stopOpacity="1" /><Stop offset="1" stopColor="white" stopOpacity="0" /></RadialGradient></Defs>
        {Array.from({ length: 72 }, (_, i) => {
          const a = i * 2 * Math.PI / 72, b = (i + 1) * 2 * Math.PI / 72;
          const x1 = center + center * Math.cos(a), y1 = center + center * Math.sin(a), x2 = center + center * Math.cos(b), y2 = center + center * Math.sin(b);
          return <Path key={i} d={`M ${center} ${center} L ${x1} ${y1} A ${center} ${center} 0 0 1 ${x2} ${y2} Z`} fill={colorFromWheel(x1, y1, size, brightness)} />;
        })}
        <Circle cx={center} cy={center} r={center} fill={`url(#${gradientId})`} />
        <Circle cx={point.x} cy={point.y} r={5} stroke="white" strokeWidth={2} fill="none" />
      </Svg>
    </View>
    <Text>Brightness</Text><Slider accessibilityLabel="Brightness" style={{ width: size }} minimumValue={0} maximumValue={1} value={brightness} onSlidingStart={() => onInteractionChange?.(true)} onSlidingComplete={() => onInteractionChange?.(false)} onValueChange={v => { setBrightness(v); onChange(colorFromWheel(point.x, point.y, size, v)); }} />
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: color }} /><Text accessibilityLiveRegion="polite" style={{ fontSize: 18 }}>Color: {getColorName(undefined, color)}</Text></View>
    <View style={{ flexDirection: 'row', gap: 16 }}>{onDone ? <TouchableOpacity accessibilityRole="button" onPress={onDone} style={{ minHeight: 44, justifyContent: 'center' }}><Text>Done</Text></TouchableOpacity> : null}{onReset ? <TouchableOpacity accessibilityRole="button" onPress={onReset} style={{ minHeight: 44, justifyContent: 'center' }}><Text>Reset to auto</Text></TouchableOpacity> : null}</View>
  </View>;
}
