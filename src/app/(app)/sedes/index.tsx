import { Ionicons } from '@expo/vector-icons';
import { Href, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConfirmModal, InfoModal } from '../../../components/Modals';
import { Colors } from '../../../constants/colors';
import { Fonts } from '../../../constants/fonts';
import { useAuth } from '../../../providers/AuthProvider';

interface Sede {
  id: string;
  nombre: string;
  descripcion: string;
  total_equipos: number;
  activa: boolean;
  created_at: string;
}

// Datos estáticos de las sedes disponibles
const SEDES_DISPONIBLES: Sede[] = [
  {
    id: '1',
    nombre: 'Sede Guadalajara',
    descripcion: 'Liga de fútbol 7 en Guadalajara con los mejores equipos de la zona',
    total_equipos: 16,
    activa: true,
    created_at: '2024-01-01'
  },
  {
    id: '2',
    nombre: 'Sede El Casar',
    descripcion: 'Liga de fútbol 7 en El Casar con equipos locales y competición intensa',
    total_equipos: 12,
    activa: true,
    created_at: '2024-01-02'
  }
];

export default function SedesScreen() {
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [selectedSede, setSelectedSede] = useState<Sede | null>(null);
  const { role, fullName, signOut } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Cargar sedes
  const fetchSedes = async () => {
    try {
      // Simular un pequeño delay para mostrar el loading
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSedes(SEDES_DISPONIBLES);
    } catch (error) {
      setShowErrorModal(true);
      console.error('Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSedes();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchSedes();
  };

  const handleSedePress = (sede: Sede) => {
    setSelectedSede(sede);
  };

  const handleSignOut = () => {
    setShowSignOutModal(true);
  };

  const confirmSignOut = async () => {
    await signOut();
    setShowSignOutModal(false);
  };

  const renderSedeCard = ({ item, index }: { item: Sede; index: number }) => {
    const isSolid = index % 2 === 0;
    const textStyle = isSolid && styles.onPrimary;
    return (
      <TouchableOpacity
        style={[styles.sedeCard, isSolid && styles.sedeCardSolid]}
        onPress={() => handleSedePress(item)}
        activeOpacity={0.8}
      >
        <Text style={[styles.watermark, isSolid && styles.watermarkSolid]} accessible={false}>
          {index + 1}
        </Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.activa ? '● En juego' : 'Sin actividad'}</Text>
        </View>
        <Text style={[styles.sedeNombre, textStyle]}>{item.nombre}</Text>
        <Text style={[styles.sedeDescripcion, textStyle]}>{item.descripcion}</Text>
        <Text style={[styles.sedeEquipos, textStyle]}>{item.total_equipos} equipos →</Text>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="football-outline" size={64} color={Colors.text.disabled} />
      <Text style={styles.emptyTitle}>No hay ligas disponibles</Text>
      <Text style={styles.emptyDescription}>
        Por el momento no hay ligas activas. Vuelve a intentar más tarde.
      </Text>
    </View>
  );

  const renderHeader = () => (
    <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
      <View style={styles.headerTop}>
        <Text style={styles.greeting}>
          Hola,{' '}
          {fullName ||
            (role === 'arbitro'
              ? 'árbitro'
              : role === 'jugador'
              ? 'jugador'
              : role === 'espectador'
              ? 'espectador'
              : 'usuario')}
        </Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={() => router.push('/(app)/perfil' as Href)}
            accessibilityLabel="Personalizar perfil"
          >
            <Ionicons name="person-circle-outline" size={26} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleSignOut}
            accessibilityLabel="Cerrar sesión"
          >
            <Ionicons name="log-out-outline" size={24} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.headerTitle}>
        Elige tu{'\n'}<Text style={styles.headerAccent}>campo</Text>
      </Text>
    </View>
  );

  if (loading) {
    return (
      <>
        <StatusBar barStyle="light-content" backgroundColor={Colors.background.primary} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Cargando ligas...</Text>
        </View>
      </>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background.primary} />
      <View style={styles.container}>
        <FlatList
          data={sedes}
          renderItem={renderSedeCard}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
        />
      </View>

      {/* Modales */}
      <InfoModal
        visible={showErrorModal}
        onClose={() => setShowErrorModal(false)}
        title="Error"
        message="Ocurrió un error inesperado al cargar las ligas"
        type="error"
        buttonText="Entendido"
      />

      <ConfirmModal
        visible={showSignOutModal}
        onClose={() => setShowSignOutModal(false)}
        onConfirm={confirmSignOut}
        title="Cerrar Sesión"
        message="¿Estás seguro que quieres cerrar sesión?"
        confirmText="Cerrar Sesión"
        cancelText="Cancelar"
        type="danger"
      />

      <InfoModal
        visible={!!selectedSede}
        onClose={() => setSelectedSede(null)}
        title={selectedSede?.nombre ?? 'Liga'}
        message={`La sección de ${selectedSede?.nombre ?? 'esta liga'} estará disponible próximamente.`}
        type="info"
        buttonText="Entendido"
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background.primary },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: { color: Colors.text.secondary, fontSize: 16, marginTop: 16 },
  listContainer: { flexGrow: 1, paddingHorizontal: 18, paddingBottom: 32 },
  header: { paddingBottom: 24 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  greeting: { fontFamily: Fonts.heading, fontSize: 20, textTransform: 'uppercase', color: Colors.primary },
  logoutButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  headerTitle: {
    fontFamily: Fonts.display,
    fontSize: 68,
    lineHeight: 66,
    textTransform: 'uppercase',
    color: Colors.text.primary,
  },
  headerAccent: { color: Colors.primary },
  sedeCard: {
    minHeight: 220,
    marginBottom: 18,
    padding: 18,
    overflow: 'hidden',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: Colors.background.secondary,
    borderBottomRightRadius: 40,
  },
  sedeCardSolid: { backgroundColor: Colors.primary },
  watermark: {
    position: 'absolute',
    right: 0,
    top: -30,
    fontFamily: Fonts.display,
    fontSize: 200,
    color: Colors.background.watermark,
  },
  watermarkSolid: { color: Colors.primaryDark },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 3,
    backgroundColor: Colors.background.primary,
  },
  badgeText: { fontFamily: Fonts.heading, fontSize: 15, textTransform: 'uppercase', color: Colors.text.primary },
  sedeNombre: {
    fontFamily: Fonts.display,
    fontSize: 42,
    lineHeight: 42,
    textTransform: 'uppercase',
    color: Colors.text.primary,
  },
  sedeDescripcion: { maxWidth: '80%', fontSize: 14, fontWeight: '600', color: Colors.text.secondary },
  sedeEquipos: { fontFamily: Fonts.display, fontSize: 22, textTransform: 'uppercase', color: Colors.text.primary },
  onPrimary: { color: Colors.text.onPrimary },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyTitle: {
    fontFamily: Fonts.display,
    fontSize: 26,
    textTransform: 'uppercase',
    color: Colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 32,
  },
});
