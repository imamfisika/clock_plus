/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  StatusBar,
  TouchableOpacity,
  Alert,
} from 'react-native';

import KeepAwake from 'react-native-keep-awake';

function App() {
  const getCurrentTime = () => {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    return { h, m, s };
  };

  const [time, setTime] = useState(getCurrentTime());
  type PrayerTimes = {
    Fajr: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
    [key: string]: string;
  };
  const [times, setTimes] = useState<PrayerTimes | null>(null);
  // Pomodoro
  const FOCUS_SECONDS = 25 * 60; // default 25 menit
  const BREAK_SECONDS = 5 * 60; // default 5 menit
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [timeLeft, setTimeLeft] = useState(FOCUS_SECONDS);
  const intervalRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const LAT = -6.242151; // Latitude for Tangerang
  const LON = 106.728668; // Longitude for Tangerang

  useEffect(() => {
    async function fetchPrayerTimes() {
      try {
        const response = await fetch(
          `http://api.aladhan.com/v1/timings?latitude=${LAT}&longitude=${LON}&method=1`,
        );
        const json = await response.json();
        setTimes(json.data.timings);
        console.log('Prayer times fetched:', json.data.timings);
      } catch (e) {
        console.warn('Error fetching prayer times:', e);
      }
    }

    fetchPrayerTimes();

    const timer = setInterval(() => {
      setTime(getCurrentTime());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Pomodoro timer effect
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
            }
            setIsRunning(false);
            // switch mode
            setIsBreak(prevBreak => {
              const nextIsBreak = !prevBreak;
              setTimeLeft(nextIsBreak ? BREAK_SECONDS : FOCUS_SECONDS);
              // optional: notify user
              Alert.alert(
                'Pomodoro',
                nextIsBreak ? 'Mulai istirahat' : 'Mulai fokus',
              );
              return nextIsBreak;
            });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  function resetPomodoro() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setIsRunning(false);
    setIsBreak(false);
    setTimeLeft(FOCUS_SECONDS);
  }

  // pomodoro controls
  function toggleStartPause() {
    setIsRunning(prev => !prev);
  }

  function formatMMSS(sec: number) {
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  return (
    <View style={styles.container}>
      <KeepAwake />

      <View style={styles.sholat}>
       
        <Text style={styles.item}>Subuh : {times?.Fajr}</Text>
        <Text style={styles.item}>Dhuhur : {times?.Dhuhr}</Text>
        <Text style={styles.item}>Ashar : {times?.Asr}</Text>
        <Text style={styles.item}>Maghrib : {times?.Maghrib}</Text>
        <Text style={styles.item}>Isya : {times?.Isha}</Text>
      </View>

      <View>
        <View style={styles.clockRow}>
          <StatusBar hidden={true} />
          <Text style={styles.time}>{time.h}</Text>
          <Text style={styles.separator}>:</Text>
          <Text style={styles.time}>{time.m}</Text>
        </View>

        {/* Pomodoro */}
        <View style={styles.pomodoroBox}>
          <Text style={styles.pomodoMode}>
            {isBreak ? 'Istirahat' : 'Fokus'}
          </Text>
          <Text style={styles.pomodoTimer}>{formatMMSS(timeLeft)}</Text>

          <View style={styles.pomodoButtons}>
            <TouchableOpacity style={styles.btn} onPress={toggleStartPause}>
              <Text style={styles.btnText}>
                {isRunning ? 'Pause' : 'Start'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btn, styles.btnSecondary]}
              onPress={resetPomodoro}
            >
              <Text style={styles.btnText}>Reset</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
    backgroundColor: '#000',
  },
  clockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 0,
  },
  time: {
    fontSize: 160,
    color: '#0f0',
    fontWeight: '700',
  },
  separator: {
    fontSize: 64,
    color: '#0f0',
    marginHorizontal: 5,
  },

  sholat: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
    display: 'flex',
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },

  title: {
    color: '#0ff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  item: {
    color: '#fff',
    fontSize: 20,
    marginVertical: 2,
    fontWeight: 300,
  },

  pomodoroBox: { 
    marginTop: 0, 
    alignItems: 'center', 
    display: 'flex', 
    flexDirection: 'row', 
    gap: 20, 
    justifyContent: 'space-around',  
    padding: 5,
    alignContent: 'center',

  },
  pomodoMode: { color: '#aaa', fontSize: 30, marginBottom: 6 },
  pomodoTimer: { color: '#fff', fontSize: 30, fontWeight: '700' },
  pomodoButtons: { flexDirection: 'row', marginTop: 12, marginBottom: 20 },
  btn: {
    paddingVertical: 5,
    paddingHorizontal: 18,
    backgroundColor: '#0a84ff',
    borderRadius: 8,
    marginHorizontal: 8,
  },
  btnSecondary: { backgroundColor: '#444' },
  btnText: { color: '#fff', fontWeight: '600' },
});

export default App;
