import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LatLon } from '../lib/runTypes';
import { RouteShape } from './RouteShape';

/** Webbversion: riktig karta finns bara i mobilen, här visas ruttens form. */
export function RouteMap({ route, style }: { route: LatLon[][]; live?: boolean; position?: LatLon | null; style?: ViewStyle; interactive?: boolean }) {
  return (
    <View style={[styles.wrap, style]}>
      <RouteShape route={route} style={StyleSheet.absoluteFill} stroke={4} />
      <Text style={styles.note}>Kartan visas i mobilappen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: '#e9e6df', overflow: 'hidden' },
  note: { position: 'absolute', left: 10, bottom: 8, color: '#6f737c', fontSize: 12 },
});
