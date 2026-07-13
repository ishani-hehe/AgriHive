import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Animated, StatusBar } from 'react-native';

const SCREENS = { HOME: 'HOME', REPORT: 'REPORT', FARMS: 'FARMS', WEATHER: 'WEATHER' };

function ReportHazardScreen({ onBack }) {
  const [step, setStep] = useState(0);
  const hazards = ['Pesticide Spray', 'Pest Sighting', 'Hailstorm', 'Flood', 'Disease', 'Fire'];
  const [selected, setSelected] = useState(null);

  if (step === 2) {
    return (
      <View style={[styles.screen, { backgroundColor: '#0a1508' }]}>
        <Text style={{ fontSize: 64, marginBottom: 20 }}>🌾</Text>
        <Text style={[styles.title, { color: '#92fe9d', fontSize: 24 }]}>Downwind Farms Alerted!</Text>
        <View style={styles.card}><Text style={styles.cl}>Hazard</Text><Text style={styles.cv}>Pesticide Drift</Text></View>
        <View style={styles.card}><Text style={styles.cl}>Wind</Text><Text style={styles.cv}>NW at 14 km/h</Text></View>
        <View style={styles.card}><Text style={styles.cl}>Drift Radius</Text><Text style={[styles.cv, { color: '#F37335' }]}>2.3 km</Text></View>
        <View style={styles.card}><Text style={styles.cl}>Farms Alerted</Text><Text style={[styles.cv, { color: '#FDC830' }]}>14 farms</Text></View>
        <View style={styles.card}><Text style={styles.cl}>Alert Language</Text><Text style={styles.cv}>Marathi</Text></View>
        <View style={styles.card}><Text style={styles.cl}>ETA to Impact</Text><Text style={[styles.cv, { color: '#ff4444' }]}>32 minutes</Text></View>
        <TouchableOpacity style={styles.ghost} onPress={onBack}><Text style={styles.ghostT}>← Back</Text></TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.screen, { paddingTop: 60 }]}>
      <Text style={[styles.title, { fontSize: 24, textAlign: 'left', paddingHorizontal: 20 }]}>Report Hazard</Text>
      <Text style={[styles.sub, { textAlign: 'left', paddingHorizontal: 20 }]}>Voice report or select hazard type</Text>

      <TouchableOpacity style={styles.voiceBtn}>
        <Text style={{ fontSize: 32 }}>🎙️</Text>
        <Text style={{ color: '#fff', fontWeight: '700', marginTop: 8 }}>Speak in Your Language</Text>
      </TouchableOpacity>

      <View style={styles.grid}>
        {hazards.map(h => (
          <TouchableOpacity key={h} style={[styles.pill, selected === h && styles.pillActive]} onPress={() => setSelected(h)}>
            <Text style={[styles.pillText, selected === h && { color: '#000' }]}>{h}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[styles.submitBtn, { opacity: selected ? 1 : 0.4 }]} onPress={() => selected && setStep(2)} disabled={!selected}>
        <Text style={styles.submitText}>🚨 Alert Nearby Farms →</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.ghost, { marginBottom: 40 }]} onPress={onBack}><Text style={styles.ghostT}>← Cancel</Text></TouchableOpacity>
    </ScrollView>
  );
}

function FarmsScreen({ onBack }) {
  const farms = [
    { name: 'Rajesh Patil', crop: 'Cotton', organic: true, dist: '0.8 km' },
    { name: 'Suresh Jadhav', crop: 'Soybean', organic: false, dist: '1.2 km' },
    { name: 'Priya Deshpande', crop: 'Sugarcane', organic: true, dist: '1.8 km' },
    { name: 'Amit Kulkarni', crop: 'Grape', organic: true, dist: '2.1 km' },
  ];

  return (
    <ScrollView style={[styles.screen, { paddingTop: 60 }]}>
      <Text style={[styles.title, { fontSize: 24, textAlign: 'left', paddingHorizontal: 20 }]}>Nearby Farms</Text>
      <Text style={[styles.sub, { textAlign: 'left', paddingHorizontal: 20 }]}>Neo4j spatial graph — 5km radius</Text>
      {farms.map((f, i) => (
        <View key={i} style={styles.farmCard}>
          <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>{f.name}</Text>
          <Text style={{ color: '#888', marginTop: 4 }}>{f.crop} • {f.dist} {f.organic ? '• 🌿 Organic' : ''}</Text>
        </View>
      ))}
      <TouchableOpacity style={[styles.ghost, { marginBottom: 40 }]} onPress={onBack}><Text style={styles.ghostT}>← Back</Text></TouchableOpacity>
    </ScrollView>
  );
}

function WeatherScreen({ onBack }) {
  return (
    <View style={styles.screen}>
      <Text style={[styles.title, { fontSize: 24 }]}>Weather Intel</Text>
      <View style={[styles.card, { marginTop: 30 }]}><Text style={styles.cl}>Wind</Text><Text style={styles.cv}>NW at 14.2 km/h</Text></View>
      <View style={styles.card}><Text style={styles.cl}>Temp</Text><Text style={styles.cv}>31.5°C</Text></View>
      <View style={styles.card}><Text style={styles.cl}>Humidity</Text><Text style={styles.cv}>72%</Text></View>
      <View style={styles.card}><Text style={styles.cl}>Rain</Text><Text style={styles.cv}>15% chance</Text></View>
      <View style={[styles.card, { backgroundColor: 'rgba(253,200,48,0.1)', borderColor: 'rgba(253,200,48,0.2)', borderWidth: 1 }]}>
        <Text style={[styles.cl, { color: '#FDC830' }]}>Advisory</Text>
        <Text style={[styles.cv, { color: '#FDC830', fontSize: 12, maxWidth: 180 }]}>Avoid aerial spray. Use ground application.</Text>
      </View>
      <TouchableOpacity style={styles.ghost} onPress={onBack}><Text style={styles.ghostT}>← Back</Text></TouchableOpacity>
    </View>
  );
}

function HomeScreen({ onNavigate }) {
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(fade, { toValue: 1, duration: 800, useNativeDriver: true }).start(); }, []);

  return (
    <Animated.View style={[styles.screen, { opacity: fade }]}>
      <StatusBar barStyle="light-content" />
      <Text style={styles.title}>AgriHive</Text>
      <Text style={[styles.sub, { color: '#FDC830', fontWeight: '600', letterSpacing: 2, textTransform: 'uppercase' }]}>Crop Hazard Defense</Text>
      <Text style={styles.sub}>Protect your farm. Alert your neighbors.</Text>

      <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: '#FDC830' }]} onPress={() => onNavigate(SCREENS.REPORT)}>
        <Text style={[styles.primaryText, { color: '#000' }]}>🚨 Report Hazard</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuBtn} onPress={() => onNavigate(SCREENS.FARMS)}>
        <Text style={styles.menuText}>🌾 Nearby Farms</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuBtn} onPress={() => onNavigate(SCREENS.WEATHER)}>
        <Text style={styles.menuText}>🌬️ Weather Intel</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>Built for HackHazards '26 | Sarvam AI + Neo4j Spatial + Render</Text>
    </Animated.View>
  );
}

export default function App() {
  const [screen, setScreen] = useState(SCREENS.HOME);
  switch (screen) {
    case SCREENS.REPORT: return <ReportHazardScreen onBack={() => setScreen(SCREENS.HOME)} />;
    case SCREENS.FARMS: return <FarmsScreen onBack={() => setScreen(SCREENS.HOME)} />;
    case SCREENS.WEATHER: return <WeatherScreen onBack={() => setScreen(SCREENS.HOME)} />;
    default: return <HomeScreen onNavigate={setScreen} />;
  }
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0a0a0f', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  title: { color: '#fff', fontSize: 42, fontWeight: '900', letterSpacing: -1 },
  sub: { color: '#888', fontSize: 15, textAlign: 'center', marginTop: 6 },
  primaryBtn: { marginTop: 40, paddingVertical: 18, paddingHorizontal: 50, borderRadius: 16 },
  primaryText: { fontSize: 20, fontWeight: '800' },
  menuBtn: { marginTop: 14, backgroundColor: 'rgba(255,255,255,0.06)', paddingVertical: 16, paddingHorizontal: 40, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', width: 260, alignItems: 'center' },
  menuText: { color: '#ccc', fontSize: 16, fontWeight: '600' },
  ghost: { marginTop: 24, paddingVertical: 12, paddingHorizontal: 24 },
  ghostT: { color: '#888', fontSize: 14 },
  footer: { position: 'absolute', bottom: 30, color: '#333', fontSize: 11 },
  card: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 16, width: 280, marginTop: 12, flexDirection: 'row', justifyContent: 'space-between' },
  cl: { color: '#888', fontSize: 14 }, cv: { color: '#fff', fontSize: 14, fontWeight: '700' },
  voiceBtn: { alignItems: 'center', padding: 30, marginHorizontal: 20, marginTop: 16, backgroundColor: 'rgba(253,200,48,0.08)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(253,200,48,0.2)' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 20, marginTop: 16 },
  pill: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  pillActive: { backgroundColor: '#FDC830', borderColor: '#FDC830' },
  pillText: { color: '#ccc', fontWeight: '600' },
  submitBtn: { marginTop: 24, marginHorizontal: 20, backgroundColor: '#F37335', paddingVertical: 16, borderRadius: 14, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  farmCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: 18, marginHorizontal: 20, marginTop: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
});
