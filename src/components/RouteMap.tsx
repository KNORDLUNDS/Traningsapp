import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { LatLon } from '../lib/runTypes';
import { run } from '../lib/runTheme';

type Props = {
  route: LatLon[][];
  /** Live-läge: kartan följer löparen. */
  live?: boolean;
  position?: LatLon | null;
  style?: ViewStyle;
  interactive?: boolean;
};

/** Karta med rutten. Apple Maps på iPhone, Google Maps på Android. */
export function RouteMap({ route, live, position, style, interactive = true }: Props) {
  const ref = useRef<MapView>(null);
  const [follow, setFollow] = useState(true);
  const [ready, setReady] = useState(false);
  const all = route.flat();
  const first = all[0];
  const last = all[all.length - 1];

  // Live: följ positionen
  useEffect(() => {
    if (!live || !follow || !ready || !position) return;
    ref.current?.animateCamera({ center: position, zoom: 16 }, { duration: 500 });
  }, [live, follow, ready, position?.latitude, position?.longitude]);

  // Efteråt: zooma så hela rutten syns
  useEffect(() => {
    if (live || !ready || all.length < 2) return;
    ref.current?.fitToCoordinates(all, {
      edgePadding: { top: 40, right: 40, bottom: 40, left: 40 },
      animated: false,
    });
  }, [live, ready, all.length]);

  const center = position ?? last ?? { latitude: 59.3293, longitude: 18.0686 };

  return (
    <View style={[styles.wrap, style]}>
      <MapView
        ref={ref}
        style={StyleSheet.absoluteFill}
        initialRegion={{ ...center, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
        onMapReady={() => setReady(true)}
        showsUserLocation={!!live}
        showsMyLocationButton={false}
        showsCompass={false}
        toolbarEnabled={false}
        userInterfaceStyle="dark"
        customMapStyle={Platform.OS === 'android' ? darkMapStyle : undefined}
        scrollEnabled={interactive}
        zoomEnabled={interactive}
        rotateEnabled={false}
        pitchEnabled={false}
        onPanDrag={() => live && setFollow(false)}
      >
        {route.map((seg, i) =>
          seg.length > 1 ? (
            <Polyline key={i} coordinates={seg} strokeColor={run.route} strokeWidth={5} lineCap="round" lineJoin="round" />
          ) : null,
        )}
        {first && <Marker coordinate={first} pinColor={run.start} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false}>
          <View style={[styles.dot, { backgroundColor: run.start }]} />
        </Marker>}
        {!live && last && all.length > 1 && (
          <Marker coordinate={last} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false}>
            <View style={[styles.dot, { backgroundColor: run.finish }]} />
          </Marker>
        )}
      </MapView>
      {live && !follow && (
        <Pressable style={styles.recenter} onPress={() => setFollow(true)}>
          <Text style={styles.recenterText}>Centrera</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden', backgroundColor: '#1a1d24' },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#ffffff' },
  recenter: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    backgroundColor: 'rgba(15,17,21,0.85)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  recenterText: { color: '#f2f4f8', fontWeight: '600' },
});

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#1d2027' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8a93a6' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1d2027' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#1f2b24' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2c313c' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#22262e' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#3a4050' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0e1a26' }] },
];
