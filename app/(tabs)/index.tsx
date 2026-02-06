
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Dimensions, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence
} from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';

// --- CONSTANTS ---
const { width } = Dimensions.get('window');
const PAD_MARGIN = 15;
const COLUMNS = 2;
const PAD_SIZE = (width - (PAD_MARGIN * (COLUMNS + 1))) / COLUMNS;

// --- TYPES ---
interface SoundPadData {
  id: string;
  label: string;
  color: string;
  soundUrl: string;
  key: string; // Keyboard shortcut
}

const SOUND_KIT: SoundPadData[] = [
  { id: '1', label: 'KICK', color: '#F72585', soundUrl: 'https://raw.githubusercontent.com/wesbos/JavaScript30/master/01%20-%20JavaScript%20Drum%20Kit/sounds/kick.wav', key: 'a' },
  { id: '2', label: 'SNARE', color: '#4CC9F0', soundUrl: 'https://raw.githubusercontent.com/wesbos/JavaScript30/master/01%20-%20JavaScript%20Drum%20Kit/sounds/snare.wav', key: 's' },
  { id: '3', label: 'HI-HAT', color: '#F72585', soundUrl: 'https://raw.githubusercontent.com/wesbos/JavaScript30/master/01%20-%20JavaScript%20Drum%20Kit/sounds/hihat.wav', key: 'd' },
  { id: '4', label: 'CLAP', color: '#4361EE', soundUrl: 'https://raw.githubusercontent.com/wesbos/JavaScript30/master/01%20-%20JavaScript%20Drum%20Kit/sounds/clap.wav', key: 'j' },
  { id: '5', label: 'BASS', color: '#7209B7', soundUrl: 'https://raw.githubusercontent.com/wesbos/JavaScript30/master/01%20-%20JavaScript%20Drum%20Kit/sounds/boom.wav', key: 'k' },
  { id: '6', label: 'VOX', color: '#3A0CA3', soundUrl: 'https://raw.githubusercontent.com/wesbos/JavaScript30/master/01%20-%20JavaScript%20Drum%20Kit/sounds/tink.wav', key: 'l' },
];

// --- COMPONENTS ---

const Pad = ({ data }: { data: SoundPadData }) => {
  const scale = useSharedValue(1);
  const borderColor = useSharedValue('transparent');
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      borderColor: borderColor.value,
      opacity: opacity.value,
    };
  });

  const playSound = async () => {
    try {
      // 1. Haptics (Native only)
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }

      // 2. Audio (Create new instance for polyphony)
      const { sound } = await Audio.Sound.createAsync(
        { uri: data.soundUrl },
        { shouldPlay: true }
      );

      // Cleanup sound from memory after it finishes (optional but good practice)
      sound.setOnPlaybackStatusUpdate(async (status) => {
        if (status.isLoaded && status.didJustFinish) {
          await sound.unloadAsync();
        }
      });

    } catch (error) {
      console.log('Error playing sound:', error);
    }
  };

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
    // Flash white border
    borderColor.value = withSequence(
      withTiming('#FFFFFF', { duration: 0 }),
      withTiming('transparent', { duration: 300 })
    );
    playSound();
  };

  const handlePressOut = () => {
    scale.value = withSpring(1.0);
  };

  // Keyboard Event Listener (Web Support)
  useEffect(() => {
    if (Platform.OS === 'web') {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key.toLowerCase() === data.key) {
          handlePressIn();
        }
      };

      const handleKeyUp = (e: KeyboardEvent) => {
        if (e.key.toLowerCase() === data.key) {
          handlePressOut();
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);

      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyDown);
      };
    }
  }, [data.key]); // Depend on key to re-bind if data changes (unlikely)

  return (
    <Animated.View style={[styles.padContainer, animatedStyle]}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.padInner, { shadowColor: data.color }]}
      >
        <Text style={[styles.padLabel, { textShadowColor: data.color }]}>
          {data.label}
        </Text>
        <Text style={styles.padId}>{data.id.padStart(2, '0')}</Text>
        {/* Keyboard Hint */}
        <View style={styles.keyHintContainer}>
          <Text style={styles.keyHint}>{data.key.toUpperCase()}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function HapticSoundboard() {
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    // Simulate System Boot
    const timer = setTimeout(() => {
      setBooting(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  if (booting) {
    return (
      <View style={styles.bootContainer}>
        <StatusBar style="light" />
        <Text style={styles.bootText}>SYSTEM BOOT...</Text>
        <Text style={styles.bootSubText}>INITIALIZING HAPTIC ENGINE</Text>
        <ActivityIndicator size="small" color="#4CC9F0" style={{ marginTop: 20 }} />
      </View>
    );
  }

  return (
    <LinearGradient
      colors={['#1a1a2e', '#16213e']}
      style={styles.container}
    >
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>HAPTIC // DRUMS</Text>
        <Text style={styles.subtitle}>v1.0 PREMIUM</Text>
      </View>

      {/* Grid */}
      <View style={styles.grid}>
        {SOUND_KIT.map((pad) => (
          <Pad key={pad.id} data={pad} />
        ))}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 80,
    alignItems: 'center',
  },
  bootContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bootText: {
    color: '#4CC9F0',
    fontFamily: 'Courier',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  bootSubText: {
    color: '#F72585',
    fontFamily: 'Courier',
    fontSize: 14,
    opacity: 0.8,
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 2,
    textShadowColor: '#4CC9F0',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  subtitle: {
    color: '#F72585',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 4,
    marginTop: 5,
    opacity: 0.8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: '100%',
  },
  padContainer: {
    width: PAD_SIZE,
    height: PAD_SIZE,
    margin: PAD_MARGIN / 2,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'transparent', // Animated
  },
  padInner: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)', // Glassy
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    // Shadow Glow
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
  },
  padLabel: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1.5,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  padId: {
    position: 'absolute',
    top: 15,
    right: 15,
    color: 'rgba(255, 255, 255, 0.3)',
    fontSize: 10,
    fontWeight: 'bold',
  },
  keyHintContainer: {
    position: 'absolute',
    bottom: 15,
    right: 15,
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  keyHint: {
    color: '#4CC9F0',
    fontSize: 10,
    fontWeight: '900',
    opacity: 0.8,
  },
});
