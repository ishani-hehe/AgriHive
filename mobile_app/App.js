import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Animated, StatusBar, ActivityIndicator } from 'react-native';
import Constants from 'expo-constants';

const SCREENS = { HOME: 'HOME', REPORT: 'REPORT', FARMS: 'FARMS', WEATHER: 'WEATHER' };

function ReportHazardScreen({ onBack }) {
  const [step, setStep] = useState(0);
  const hazards = ['Pesticide Spray', 'Pest Sighting', 'Hailstorm', 'Flood', 'Disease', 'Fire'];
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  // Matches main.py HazardReport/HazardResponse contract (main.py:37-56)
  const HAZARD_MAP = {
    'Pesticide Spray': { hazard_type: 'pesticide_drift', chemical: 'Chlorpyrifos' },
    'Pest Sighting': { hazard_type: 'pest_invasion', chemical: null },
    'Hailstorm': { hazard_type: 'weather_anomaly', chemical: null },
    'Flood': { hazard_type: 'weather_anomaly', chemical: null },
    'Disease': { hazard_type: 'pest_invasion', chemical: null },
    'Fire': { hazard_type: 'weather_anomaly', chemical: null },
  };

  const getApiUrl = () => {
    try {
      const fromConstants = Constants?.expoConfig?.extra?.apiUrl || Constants?.manifest?.extra?.apiUrl;
      const raw = fromConstants || 'http://192.168.1.36:8000';
      return String(raw).replace(/\/$/, '');
    } catch {
      return 'http://192.168.1.36:8000';
    }
  };

  const handleAlert = async () => {
    if (!selected || loading) return;
    setLoading(true);
    setError(null);
    const mapped = HAZARD_MAP[selected] || { hazard_type: 'pesticide_drift', chemical: null };
    const payload = {
      hazard_type: mapped.hazard_type,
      chemical: mapped.chemical,
      latitude: 19.076,
      longitude: 72.877,
      wind_direction: 'NW',
      wind_speed_kmh: 12.0,
      reporter_language: 'mr-IN',
    };
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(`${getApiUrl()}/api/hazard/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Server ${res.status}: ${text.slice(0, 200)}`);
      }
      const data = await res.json();
      setResult(data);
      setStep(2);
    } catch (e) {
      clearTimeout(timeoutId);
      if (e.name === 'AbortError') {
        setError('Request timed out (8s). Backend at http://192.168.1.36:8000 not reachable. Check phone & laptop on same WiFi and backend running.');
      } else {
        setError(e.message || 'Network request failed. Check API URL and that backend is running.');
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  if (step === 2 && result) {
    const langLabel = result.alert_language === 'mr-IN' ? 'Marathi (mr-IN)' : result.alert_language;
    return (
      <View style={[styles.screen, { backgroundColor: '#0a1508' }]}>
        <Text style={{ fontSize: 64, marginBottom: 20 }}>🌾</Text>
        <Text style={[styles.title, { color: '#92fe9d', fontSize: 24 }]}>Downwind Farms Alerted!</Text>
        <View style={styles.card}><Text style={styles.cl}>Hazard</Text><Text style={styles.cv}>{result.hazard_type}</Text></View>
        {result.chemical ? <View style={styles.card}><Text style={styles.cl}>Chemical</Text><Text style={styles.cv}>{result.chemical}</Text></View> : null}
        <View style={styles.card}><Text style={styles.cl}>Wind</Text><Text style={styles.cv}>{result.wind_direction}</Text></View>
        <View style={styles.card}><Text style={styles.cl}>Drift Radius</Text><Text style={[styles.cv, { color: '#F37335' }]}>{result.drift_radius_km} km</Text></View>
        <View style={styles.card}><Text style={styles.cl}>Farms Alerted</Text><Text style={[styles.cv, { color: '#FDC830' }]}>{result.farms_alerted} farms</Text></View>
        <View style={styles.card}><Text style={styles.cl}>Alert Language</Text><Text style={styles.cv}>{langLabel}</Text></View>
        <View style={styles.card}><Text style={styles.cl}>ETA to Impact</Text><Text style={[styles.cv, { color: '#ff4444' }]}>{result.eta_to_impact_minutes} minutes</Text></View>
        <View style={[styles.card, { backgroundColor: 'rgba(146,254,157,0.08)', borderColor: 'rgba(146,254,157,0.2)', borderWidth: 1 }]}>
          <Text style={styles.cl}>Report ID</Text><Text style={[styles.cv, { fontSize: 12 }]}>{result.report_id}</Text>
        </View>
        <TouchableOpacity style={styles.ghost} onPress={onBack}><Text style={styles.ghostT}>← Back</Text></TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#0a0a0f' }} contentContainerStyle={{ alignItems: 'center', justifyContent: 'center', paddingTop: 60, paddingHorizontal: 20, paddingBottom: 40 }}>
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

      {error ? (
        <View style={{ marginHorizontal: 20, marginTop: 16, backgroundColor: 'rgba(255,68,68,0.12)', borderColor: 'rgba(255,68,68,0.3)', borderWidth: 1, borderRadius: 12, padding: 14 }}>
          <Text style={{ color: '#ff6464', fontWeight: '700', fontSize: 13 }}>Request failed</Text>
          <Text style={{ color: '#ff9999', fontSize: 12, marginTop: 4 }}>{error}</Text>
          <Text style={{ color: '#888', fontSize: 11, marginTop: 6 }}>API: {getApiUrl()}/api/hazard/report</Text>
        </View>
      ) : null}

      <TouchableOpacity
        style={[styles.submitBtn, { opacity: !selected || loading ? 0.4 : 1 }]}
        onPress={handleAlert}
        disabled={!selected || loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>🚨 Alert Nearby Farms →</Text>}
      </TouchableOpacity>

      <TouchableOpacity style={[styles.ghost, { marginBottom: 40 }]} onPress={onBack}><Text style={styles.ghostT}>← Cancel</Text></TouchableOpacity>
    </ScrollView>
  );
}

function FarmsScreen({ onBack }) {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getApiUrl = () => {
    try {
      const fromConstants = Constants?.expoConfig?.extra?.apiUrl || Constants?.manifest?.extra?.apiUrl;
      const raw = fromConstants || 'http://192.168.1.36:8000';
      return String(raw).replace(/\/$/, '');
    } catch {
      return 'http://192.168.1.36:8000';
    }
  };

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    const fetchFarms = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${getApiUrl()}/api/farms/nearby?latitude=19.076&longitude=72.877&radius_km=5`, {
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`Server ${res.status}: ${text.slice(0, 200)}`);
        }
        const data = await res.json();
        if (!cancelled) setFarms(Array.isArray(data) ? data : []);
      } catch (e) {
        clearTimeout(timeoutId);
        if (!cancelled) {
          if (e.name === 'AbortError') {
            setError('Request timed out (8s). Backend at http://192.168.1.36:8000 not reachable.');
          } else {
            setError(e.message || 'Failed to load nearby farms.');
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchFarms();
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#0a0a0f' }} contentContainerStyle={{ alignItems: 'center', justifyContent: 'center', paddingTop: 60, paddingHorizontal: 20, paddingBottom: 40 }}>
      <Text style={[styles.title, { fontSize: 24, textAlign: 'left', paddingHorizontal: 20 }]}>Nearby Farms</Text>
      <Text style={[styles.sub, { textAlign: 'left', paddingHorizontal: 20 }]}>Neo4j spatial graph — 5km radius</Text>
      {loading ? (
        <View style={{ marginTop: 30, alignItems: 'center' }}>
          <ActivityIndicator color="#FDC830" size="large" />
          <Text style={{ color: '#888', marginTop: 12 }}>Loading nearby farms…</Text>
        </View>
      ) : error ? (
        <View style={{ marginHorizontal: 20, marginTop: 16, backgroundColor: 'rgba(255,68,68,0.12)', borderColor: 'rgba(255,68,68,0.3)', borderWidth: 1, borderRadius: 12, padding: 14 }}>
          <Text style={{ color: '#ff6464', fontWeight: '700', fontSize: 13 }}>Failed to load farms</Text>
          <Text style={{ color: '#ff9999', fontSize: 12, marginTop: 4 }}>{error}</Text>
          <Text style={{ color: '#888', fontSize: 11, marginTop: 6 }}>API: {(() => { try { return getApiUrl(); } catch { return 'http://192.168.1.36:8000'; } })()}/api/farms/nearby</Text>
        </View>
      ) : (
        farms.map((f) => (
          <View key={f.farm_id} style={styles.farmCard}>
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>{f.owner_name}</Text>
            <Text style={{ color: '#888', marginTop: 4 }}>{f.crop_type} • {f.area_hectares}ha {f.organic_certified ? '• 🌿 Organic' : ''} • {f.language}</Text>
          </View>
        ))
      )}
      {!loading && !error && farms.length === 0 ? (
        <Text style={{ color: '#888', marginTop: 20 }}>No farms found within 5km.</Text>
      ) : null}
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
