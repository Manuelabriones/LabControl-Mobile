import { useState, useEffect, useCallback } from 'react';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import AppHeader from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

// Los tres laboratorios que se muestran en Web y Mobile
const laboratories = [
  {
    label: 'Lab-A',
    apiNames: ['Lab-A'],
  },
  {
    label: 'Lab-B',
    apiNames: ['Lab-B'],
  },
  {
    label: 'Networks',
    apiNames: ['Networks', 'Redes'],
  },
];

const LaboratoriesScreen = ({ navigation }) => {
  const { user, token } = useAuth();

  const [computers, setComputers] = useState([]);
  const [selectedLab, setSelectedLab] = useState('Lab-A');
  const [selectedComputer, setSelectedComputer] = useState(null);

  const [materia, setMateria] = useState('');
  const [horasUso, setHorasUso] = useState('2');

  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Obtener los nombres aceptados para cada laboratorio
  const getLabAliases = (labName) => {
    const laboratory = laboratories.find(
      (lab) => lab.label === labName
    );

    return laboratory?.apiNames || [];
  };

  // Obtener los datos de la API
  const loadLaboratories = useCallback(async () => {
    try {
      const computersResponse = await apiRequest(
        '/api/labs/computers',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Normalizar la respuesta de computadoras
      const computerList = Array.isArray(computersResponse)
        ? computersResponse
        : computersResponse.computers ||
          computersResponse.data?.computers ||
          computersResponse.data ||
          [];

      if (!Array.isArray(computerList)) {
        throw new Error('Formato de respuesta de computadoras no válido.');
      }

      // Conservar únicamente los equipos de los tres laboratorios
      const allowedComputers = computerList.filter((computer) => {
        const aliases = laboratories.flatMap(
          (lab) => lab.apiNames
        );

        return aliases.some(
          (name) =>
            name.toLowerCase() ===
            String(computer.laboratorio || '').trim().toLowerCase()
        );
      });

      setComputers(allowedComputers);

      // Mantener el laboratorio seleccionado
      setSelectedLab((currentLab) => {
        return laboratories.some(
          (lab) => lab.label === currentLab
        )
          ? currentLab
          : 'Lab-A';
      });

      // Si el equipo seleccionado ya no está disponible, limpiar selección
      setSelectedComputer((currentComputer) => {
        if (!currentComputer) return null;

        const updatedComputer = allowedComputers.find(
          (computer) => computer.id === currentComputer.id
        );

        if (
          !updatedComputer ||
          getStatus(updatedComputer.estatus) !== 'Available'
        ) {
          return null;
        }

        return updatedComputer;
      });

    } catch (error) {
      Alert.alert(
        'Error',
        error.message || 'No se pudieron cargar las computadoras.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  // Cargar información al abrir la pantalla
  useEffect(() => {
    if (token) {
      loadLaboratories();
    }
  }, [token, loadLaboratories]);

  // Actualizar información
  const handleRefresh = () => {
    setRefreshing(true);
    loadLaboratories();
  };

  // Normalizar estados de la API
  const getStatus = (status) => {
    switch (String(status || '').toUpperCase()) {
      case 'DISPONIBLE':
      case 'AVAILABLE':
        return 'Available';

      case 'OCUPADA':
      case 'OCUPADO':
      case 'OCCUPIED':
        return 'Occupied';

      case 'MANTENIMIENTO':
      case 'MAINTENANCE':
        return 'Maintenance';

      default:
        return status || 'Unknown';
    }
  };

  // Filtrar computadoras por laboratorio
  const filteredComputers = computers.filter((computer) => {
    const aliases = getLabAliases(selectedLab);

    return aliases.some(
      (name) =>
        name.toLowerCase() ===
        String(computer.laboratorio || '').trim().toLowerCase()
    );
  });

  // Equipment Statistics
  const available = filteredComputers.filter(
    (computer) => getStatus(computer.estatus) === 'Available'
  ).length;

  const occupied = filteredComputers.filter(
    (computer) => getStatus(computer.estatus) === 'Occupied'
  ).length;

  const maintenance = filteredComputers.filter(
    (computer) => getStatus(computer.estatus) === 'Maintenance'
  ).length;

  // Obtener color del estado
  const getStatusStyle = (status) => {
    switch (status) {
      case 'Available':
        return styles.availableStatus;

      case 'Occupied':
        return styles.occupiedStatus;

      case 'Maintenance':
        return styles.maintenanceStatus;

      default:
        return styles.availableStatus;
    }
  };

  // Obtener icono del laboratorio
  const getLaboratoryIcon = (lab) => {
    if (lab === 'Networks') {
      return 'layers-outline';
    }

    return 'desktop-outline';
  };

  // Obtener identificador y especificaciones
  const getComputerName = (computer) => {
    return computer.numeroInventario || `PC-${computer.id}`;
  };

  const getSpecifications = (computer) => {
    return computer.especificaciones || 'Specifications not available';
  };

  // Seleccionar computadora disponible
  const handleSelectComputer = (computer) => {
    if (getStatus(computer.estatus) !== 'Available') {
      return;
    }

    setSelectedComputer(computer);
  };

  // Confirmar asignación de computadora
  const handleUseComputer = async () => {
    if (!selectedComputer) {
      Alert.alert(
        'No computer selected',
        'Please select an available computer.'
      );
      return;
    }

    if (!materia.trim()) {
      Alert.alert(
        'Required field',
        'Please enter the subject or course.'
      );
      return;
    }

    const hours = Number(horasUso);

    if (!Number.isInteger(hours) || hours < 1) {
      Alert.alert(
        'Invalid hours',
        'Enter a valid number of hours (at least 1).'
      );
      return;
    }

    if (!user?.id) {
      Alert.alert(
        'User not found',
        'Your user information could not be retrieved. Please sign in again.'
      );
      return;
    }

    try {
      setAssigning(true);

      // Crear asignación en la API
      await apiRequest('/api/labs/assignments', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          computerId: selectedComputer.id,
          userId: user.id,
          materia: materia.trim(),
          horasUso: hours,
        }),
      });

      const assignedComputer = selectedComputer;

      // Limpiar selección
      setSelectedComputer(null);
      setMateria('');
      setHorasUso('2');

      // Actualizar computadoras desde la API
      await loadLaboratories();

      Alert.alert(
        'Assignment successful',
        `${getComputerName(assignedComputer)} has been assigned successfully.`
      );

    } catch (error) {
      Alert.alert(
        'Assignment error',
        error.message || 'The computer could not be assigned.'
      );

      // Actualizar disponibilidad por si otro usuario ocupó el equipo
      await loadLaboratories();
    } finally {
      setAssigning(false);
    }
  };

  // Cambiar de laboratorio y limpiar selección
  const handleSelectLab = (lab) => {
    setSelectedLab(lab);
    setSelectedComputer(null);
    setMateria('');
    setHorasUso('2');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#D71929" />

        <Text style={styles.loadingText}>
          Loading laboratories...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader
        onProfilePress={() => navigation.navigate('Profile')}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#D71929']}
          />
        }
      >
        <Text style={styles.heading}>
          Computer Laboratories
        </Text>

        <Text style={styles.subtitle}>
          Equipment map and overview
        </Text>

        {/* Laboratory Selector */}
        <View style={styles.selectorCard}>
          <View style={styles.selectorTitleContainer}>
            <MaterialCommunityIcons
              name="flask-outline"
              size={19}
              color="#142D4E"
            />

            <Text style={styles.selectorTitle}>
              Select a Laboratory
            </Text>
          </View>

          {/* Mostrar únicamente los tres laboratorios */}
          <View style={styles.labButtons}>
            {laboratories.map((lab) => (
              <Pressable
                key={lab.label}
                style={[
                  styles.labButton,
                  selectedLab === lab.label &&
                    styles.labButtonActive,
                ]}
                onPress={() => handleSelectLab(lab.label)}
              >
                <View style={styles.labButtonContent}>
                  <Ionicons
                    name={getLaboratoryIcon(lab.label)}
                    size={16}
                    color={
                      selectedLab === lab.label
                        ? '#FFFFFF'
                        : '#142D4E'
                    }
                  />

                  <Text
                    style={[
                      styles.labButtonText,
                      selectedLab === lab.label &&
                        styles.labButtonTextActive,
                    ]}
                  >
                    {lab.label}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>

          {/* Equipment Statistics */}
          <View style={styles.statistics}>
            <View style={[styles.statBox, styles.availableBox]}>
              <View style={styles.statLabelContainer}>
                <Ionicons
                  name="checkmark-circle"
                  size={13}
                  color="#168A4A"
                />

                <Text style={styles.statLabel}>
                  Available
                </Text>
              </View>

              <Text style={styles.statValue}>
                {available}
              </Text>
            </View>

            <View style={[styles.statBox, styles.occupiedBox]}>
              <View style={styles.statLabelContainer}>
                <Ionicons
                  name="close-circle"
                  size={13}
                  color="#D71929"
                />

                <Text style={styles.statLabel}>
                  Occupied
                </Text>
              </View>

              <Text style={styles.statValue}>
                {occupied}
              </Text>
            </View>

            <View style={[styles.statBox, styles.maintenanceBox]}>
              <View style={styles.statLabelContainer}>
                <Ionicons
                  name="construct"
                  size={13}
                  color="#B7791F"
                />

                <Text style={styles.statLabel}>
                  Maintenance
                </Text>
              </View>

              <Text style={styles.statValue}>
                {maintenance}
              </Text>
            </View>
          </View>
        </View>

        {/* Computer Cards */}
        <View style={styles.computerGrid}>
          {filteredComputers.map((computer) => {
            const status = getStatus(computer.estatus);
            const isSelected = selectedComputer?.id === computer.id;
            const isAvailable = status === 'Available';

            return (
              <Pressable
                key={computer.id}
                style={[
                  styles.computerCard,
                  isSelected && styles.computerCardSelected,
                  !isAvailable && styles.computerCardDisabled,
                ]}
                onPress={() => handleSelectComputer(computer)}
                disabled={!isAvailable}
              >
                <View
                  style={[
                    styles.computerIconContainer,
                    isSelected && styles.computerIconSelected,
                  ]}
                >
                  <Ionicons
                    name="laptop-outline"
                    size={25}
                    color={isSelected ? '#FFFFFF' : '#D71929'}
                  />
                </View>

                <View style={styles.computerInfo}>
                  <Text style={styles.computerName}>
                    {getComputerName(computer)}
                  </Text>

                  <Text style={styles.computerDetail}>
                    {getSpecifications(computer)}
                  </Text>

                  <Text style={styles.computerDetail}>
                    {selectedLab}
                  </Text>

                  <View style={styles.statusContainer}>
                    <View
                      style={[
                        styles.statusBadge,
                        getStatusStyle(status),
                      ]}
                    >
                      <Ionicons
                        name={
                          status === 'Available'
                            ? 'checkmark-circle'
                            : status === 'Occupied'
                              ? 'close-circle'
                              : 'construct'
                        }
                        size={11}
                        color={
                          status === 'Available'
                            ? '#168A4A'
                            : status === 'Occupied'
                              ? '#D71929'
                              : '#B7791F'
                        }
                      />

                      <Text style={styles.statusText}>
                        {status}
                      </Text>
                    </View>
                  </View>

                  {isSelected && (
                    <View style={styles.selectedLabel}>
                      <Ionicons
                        name="checkmark-circle"
                        size={12}
                        color="#D71929"
                      />

                      <Text style={styles.selectedText}>
                        Selected
                      </Text>
                    </View>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>

        {filteredComputers.length === 0 && (
          <Text style={styles.emptyText}>
            No computers available in this laboratory.
          </Text>
        )}

        {/* Selected Computer Information */}
        {selectedComputer && (
          <View style={styles.selectionCard}>
            <View style={styles.selectionHeader}>
              <Ionicons
                name="laptop-outline"
                size={22}
                color="#142D4E"
              />

              <Text style={styles.selectionTitle}>
                Selected Computer
              </Text>
            </View>

            <Text style={styles.selectionName}>
              {getComputerName(selectedComputer)}
            </Text>

            <Text style={styles.selectionDetail}>
              {selectedLab} · {getSpecifications(selectedComputer)}
            </Text>

            {/* Subject */}
            <Text style={styles.fieldLabel}>
              Subject / Course
            </Text>

            <TextInput
              style={styles.formInput}
              placeholder="Example: Desarrollo Web"
              placeholderTextColor="#94A3B8"
              value={materia}
              onChangeText={setMateria}
              editable={!assigning}
            />

            {/* Usage hours */}
            <Text style={styles.fieldLabel}>
              Usage hours
            </Text>

            <TextInput
              style={styles.formInput}
              placeholder="Enter hours"
              placeholderTextColor="#94A3B8"
              keyboardType="number-pad"
              value={horasUso}
              onChangeText={setHorasUso}
              editable={!assigning}
            />

            <Pressable
              style={[
                styles.useButton,
                assigning && styles.buttonDisabled,
              ]}
              onPress={handleUseComputer}
              disabled={assigning}
            >
              {assigning ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={19}
                    color="#FFFFFF"
                  />

                  <Text style={styles.useButtonText}>
                    Use this computer
                  </Text>
                </>
              )}
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={() => setSelectedComputer(null)}
              disabled={assigning}
            >
              <Text style={styles.cancelButtonText}>
                Cancel selection
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FC',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#F4F7FC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#64748B',
    marginTop: 12,
    fontSize: 13,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 15,
    paddingTop: 7,
    paddingBottom: 25,
  },
  heading: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#142D4E',
  },
  subtitle: {
    fontSize: 12,
    color: '#718096',
    marginTop: 3,
    marginBottom: 12,
  },
  selectorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
  },
  selectorTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  selectorTitle: {
    color: '#142D4E',
    fontSize: 14,
    fontWeight: 'bold',
  },
  labButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 12,
  },
  labButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DCE3ED',
  },
  labButtonActive: {
    backgroundColor: '#D71929',
    borderColor: '#D71929',
  },
  labButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  labButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#142D4E',
  },
  labButtonTextActive: {
    color: '#FFFFFF',
  },
  statistics: {
    flexDirection: 'row',
    gap: 6,
  },
  statBox: {
    flex: 1,
    borderRadius: 9,
    paddingVertical: 9,
    alignItems: 'center',
  },
  availableBox: {
    backgroundColor: '#E3F7EA',
  },
  occupiedBox: {
    backgroundColor: '#FCE7EB',
  },
  maintenanceBox: {
    backgroundColor: '#FFF3D6',
  },
  statLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    color: '#334155',
    fontSize: 9,
    fontWeight: '600',
  },
  statValue: {
    color: '#142D4E',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 2,
  },
  computerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  computerCard: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 11,
    padding: 9,
    marginBottom: 9,
    flexDirection: 'row',
    alignItems: 'flex-start',
    elevation: 1,
    minHeight: 88,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  computerCardSelected: {
    borderColor: '#D71929',
    backgroundColor: '#FFF7F8',
    elevation: 3,
  },
  computerCardDisabled: {
    opacity: 0.75,
  },
  computerIconContainer: {
    width: 32,
    height: 34,
    backgroundColor: '#FCE8ED',
    borderRadius: 7,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 7,
  },
  computerIconSelected: {
    backgroundColor: '#D71929',
  },
  computerInfo: {
    flex: 1,
  },
  computerName: {
    color: '#142D4E',
    fontSize: 11,
    fontWeight: 'bold',
  },
  computerDetail: {
    color: '#64748B',
    fontSize: 9,
    marginTop: 3,
  },
  statusContainer: {
    alignItems: 'flex-start',
    marginTop: 6,
  },
  statusBadge: {
    borderRadius: 12,
    paddingHorizontal: 7,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  availableStatus: {
    backgroundColor: '#D9F6E3',
  },
  occupiedStatus: {
    backgroundColor: '#FCE0E5',
  },
  maintenanceStatus: {
    backgroundColor: '#FFF0C9',
  },
  statusText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#334155',
  },
  selectedLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 5,
  },
  selectedText: {
    color: '#D71929',
    fontSize: 9,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: '#718096',
    marginTop: 25,
  },
  selectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 15,
    marginTop: 7,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DCE3ED',
    elevation: 2,
  },
  selectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  selectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#142D4E',
  },
  selectionName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D71929',
  },
  selectionDetail: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 5,
    marginBottom: 15,
  },
  fieldLabel: {
    color: '#142D4E',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  formInput: {
    height: 44,
    borderWidth: 1,
    borderColor: '#DCE3ED',
    borderRadius: 8,
    paddingHorizontal: 12,
    color: '#142D4E',
    backgroundColor: '#F8FAFC',
    fontSize: 12,
    marginBottom: 14,
  },
  useButton: {
    height: 45,
    backgroundColor: '#D71929',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 5,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  useButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  cancelButton: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 3,
  },
  cancelButtonText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },
});

export default LaboratoriesScreen;
