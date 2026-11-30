import { useState, useCallback } from 'react';

import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import AppHeader from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const ActiveSessionScreen = ({ navigation }) => {
  const { user, token } = useAuth();

  const [activeSession, setActiveSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [releasing, setReleasing] = useState(false);

  const [reportIssue, setReportIssue] = useState(false);
  const [issueDescription, setIssueDescription] = useState('');

  // Obtener el identificador del usuario autenticado
  const getUserId = (userData) => {
    return (
      userData?.id ??
      userData?._id ??
      userData?.userId ??
      userData?.usuarioId
    );
  };

  // Obtener la lista de asignaciones de la API
  const getAssignments = (response) => {
    if (Array.isArray(response)) {
      return response;
    }

    const possibleLists = [
      response?.assignments,
      response?.asignaciones,
      response?.data,
      response?.data?.assignments,
      response?.data?.asignaciones,
      response?.results,
    ];

    for (const list of possibleLists) {
      if (Array.isArray(list)) {
        return list;
      }
    }

    // La API también puede devolver una asignación individual
    if (
      response &&
      typeof response === 'object' &&
      (
        response.assignmentId ||
        response.id ||
        response._id
      )
    ) {
      return [response];
    }

    return [];
  };

  // Obtener el ID del usuario asociado a la asignación
  const getAssignedUserId = (assignment) => {
    const assignedUser =
      assignment?.userId ??
      assignment?.usuarioId ??
      assignment?.idUsuario ??
      assignment?.user ??
      assignment?.usuario;

    if (
      typeof assignedUser === 'object' &&
      assignedUser !== null
    ) {
      return (
        assignedUser.id ??
        assignedUser._id ??
        assignedUser.userId ??
        assignedUser.usuarioId
      );
    }

    return assignedUser;
  };

  // Obtener el estado de la asignación
  const getAssignmentStatus = (assignment) => {
    return String(
      assignment?.estatus ||
      assignment?.status ||
      assignment?.estado ||
      ''
    ).toUpperCase();
  };

  // Comprobar si la asignación sigue activa
  const isActiveAssignment = (assignment) => {
    const status = getAssignmentStatus(assignment);

    return [
      'ASIGNADA',
      'ASSIGNED',
      'ACTIVA',
      'ACTIVE',
      'EN_USO',
      'IN_USE',
    ].includes(status);
  };

  // Consultar la asignación activa del usuario
  const loadActiveSession = useCallback(async () => {
    try {
      if (!token) {
        setActiveSession(null);
        return;
      }

      const response = await apiRequest(
        '/api/labs/assignments?estatus=ASIGNADA',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const assignments = getAssignments(response);
      const currentUserId = String(getUserId(user) ?? '');

      // Buscar la asignación del usuario autenticado
      const currentAssignment = assignments.find((assignment) => {
        const assignedUserId = getAssignedUserId(assignment);

        const sameUser =
          String(assignedUserId ?? '') === currentUserId;

        const active = isActiveAssignment(assignment);

        return sameUser && active;
      });

      // Registros para revisar la respuesta de la API
      console.log(
        'ASIGNACIONES ENCONTRADAS:',
        assignments.length
      );

      console.log(
        'ID DEL USUARIO:',
        currentUserId
      );

      console.log(
        'ASIGNACIÓN ACTIVA:',
        JSON.stringify(currentAssignment || null, null, 2)
      );

      setActiveSession(currentAssignment || null);

    } catch (error) {
      console.error('ERROR AL CONSULTAR SESIÓN:', error);

      Alert.alert(
        'Connection error',
        error.message || 'Could not load your active session.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, user]);

  // Consultar nuevamente cuando se abre la pestaña Session
  useFocusEffect(
    useCallback(() => {
      loadActiveSession();
    }, [loadActiveSession])
  );

  // Actualizar información
  const handleRefresh = () => {
    setRefreshing(true);
    loadActiveSession();
  };

  // Obtener información de la computadora
  const getComputer = () => {
    return (
      activeSession?.computer ||
      activeSession?.computadora ||
      activeSession?.equipo ||
      {}
    );
  };

  // Obtener el nombre de la computadora
  const getComputerName = () => {
    const computer = getComputer();

    if (typeof computer === 'string') {
      return computer;
    }

    return (
      computer?.numeroInventario ||
      computer?.nombre ||
      computer?.name ||
      activeSession?.numeroInventario ||
      activeSession?.computerName ||
      activeSession?.nombreEquipo ||
      activeSession?.equipoNombre ||
      'Not available'
    );
  };

  // Obtener el laboratorio
  const getLaboratory = () => {
    const computer = getComputer();

    const laboratory =
      activeSession?.laboratorio ||
      activeSession?.laboratory ||
      computer?.laboratorio;

    if (typeof laboratory === 'object' && laboratory !== null) {
      return (
        laboratory.nombre ||
        laboratory.name ||
        laboratory.nombreLaboratorio ||
        'Not available'
      );
    }

    return laboratory || 'Not available';
  };

  // Obtener la materia
  const getSubject = () => {
    return (
      activeSession?.materia ||
      activeSession?.subject ||
      activeSession?.nombreMateria ||
      'Not available'
    );
  };

  // Obtener la hora de inicio
  const getStartTime = () => {
    const date =
      activeSession?.inicio ||
      activeSession?.fechaInicio ||
      activeSession?.horaInicio ||
      activeSession?.createdAt ||
      activeSession?.startTime;

    if (!date) {
      return 'Not available';
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return String(date);
    }

    return parsedDate.toLocaleString();
  };

  // Obtener las horas de uso
  const getUsageTime = () => {
    const hours =
      activeSession?.horasUso ??
      activeSession?.usageHours ??
      activeSession?.horas;

    return hours !== undefined && hours !== null
      ? `${hours} hours`
      : 'Not available';
  };

  // Reportar problema
  const handleReport = () => {
    if (!issueDescription.trim()) {
      Alert.alert(
        'Required field',
        'Please describe the issue.'
      );
      return;
    }

    Alert.alert(
      'Pending connection',
      'The issue reporting service still needs to be connected to the API.'
    );
  };

  // Solicitar confirmación para liberar el equipo
  const handleRelease = () => {
    if (!activeSession) {
      Alert.alert(
        'No active session',
        'You do not have an assigned computer to release.'
      );
      return;
    }

    Alert.alert(
      'Release Equipment',
      '¿Deseas liberar el equipo?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Release',
          style: 'destructive',
          onPress: confirmRelease,
        },
      ]
    );
  };

  // Liberar equipo mediante la API
  const confirmRelease = async () => {
    const assignmentId =
      activeSession?.assignmentId ??
      activeSession?.id ??
      activeSession?._id ??
      activeSession?.asignacionId;

    if (!assignmentId) {
      Alert.alert(
        'Assignment error',
        'The assignment ID could not be found.'
      );
      return;
    }

    try {
      setReleasing(true);

      console.log(
        'LIBERANDO ASIGNACIÓN:',
        assignmentId
      );

      await apiRequest(
        `/api/labs/assignments/${assignmentId}/release`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setActiveSession(null);
      setIssueDescription('');
      setReportIssue(false);

      Alert.alert(
        'Equipment released',
        'The computer has been successfully released.'
      );

    } catch (error) {
      console.error('ERROR AL LIBERAR EQUIPO:', error);

      Alert.alert(
        'Release error',
        error.message || 'The computer could not be released.'
      );

      // Consultar nuevamente el estado real
      await loadActiveSession();

    } finally {
      setReleasing(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#D71929" />

        <Text style={styles.loadingText}>
          Loading active session...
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
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#D71929']}
          />
        }
      >
        <Text style={styles.heading}>
          My Active Session
        </Text>

        <Text style={styles.subtitle}>
          Assigned computer information
        </Text>

        {activeSession ? (
          <>
            {/* Assigned Computer */}
            <View style={styles.card}>
              <View style={styles.activeBanner}>
                <Ionicons
                  name="desktop-outline"
                  size={23}
                  color="#159447"
                />

                <View style={styles.bannerText}>
                  <Text style={styles.bannerTitle}>
                    You have an assigned computer
                  </Text>
                </View>

                <View style={styles.inUseBadge}>
                  <View style={styles.statusDot} />

                  <Text style={styles.inUse}>
                    In Use
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Ionicons
                  name="desktop-outline"
                  size={15}
                  color="#142D4E"
                  style={styles.infoIcon}
                />

                <Text style={styles.infoLabel}>
                  Computer:
                </Text>

                <Text style={styles.infoValue}>
                  {getComputerName()}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons
                  name="flask-outline"
                  size={15}
                  color="#142D4E"
                  style={styles.infoIcon}
                />

                <Text style={styles.infoLabel}>
                  Laboratory:
                </Text>

                <Text style={styles.infoValue}>
                  {getLaboratory()}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons
                  name="book-outline"
                  size={15}
                  color="#142D4E"
                  style={styles.infoIcon}
                />

                <Text style={styles.infoLabel}>
                  Subject:
                </Text>

                <Text style={styles.infoValue}>
                  {getSubject()}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons
                  name="calendar-outline"
                  size={15}
                  color="#142D4E"
                  style={styles.infoIcon}
                />

                <Text style={styles.infoLabel}>
                  Start Time:
                </Text>

                <Text style={styles.infoValue}>
                  {getStartTime()}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons
                  name="time-outline"
                  size={15}
                  color="#142D4E"
                  style={styles.infoIcon}
                />

                <Text style={styles.infoLabel}>
                  Usage Time:
                </Text>

                <Text style={styles.infoValue}>
                  {getUsageTime()}
                </Text>
              </View>
            </View>

            {/* Release Equipment */}
            <View style={styles.card}>
              <View style={styles.sectionHeader}>
                <Ionicons
                  name="log-out-outline"
                  size={19}
                  color="#142D4E"
                />

                <Text style={styles.sectionTitle}>
                  Release Equipment
                </Text>
              </View>

              {/* Report Issue Checkbox */}
              <Pressable
                style={styles.checkboxRow}
                onPress={() => {
                  setReportIssue(!reportIssue);

                  if (reportIssue) {
                    setIssueDescription('');
                  }
                }}
              >
                <View
                  style={[
                    styles.checkbox,
                    reportIssue && styles.checkboxActive,
                  ]}
                >
                  {reportIssue && (
                    <Ionicons
                      name="checkmark"
                      size={13}
                      color="#FFFFFF"
                    />
                  )}
                </View>

                <Text style={styles.checkboxText}>
                  Report an equipment issue
                </Text>
              </Pressable>

              {/* Issue Description */}
              {reportIssue && (
                <View>
                  <Text style={styles.label}>
                    Issue Description *
                  </Text>

                  <TextInput
                    style={styles.textArea}
                    placeholder="Describe the problem found..."
                    placeholderTextColor="#94A3B8"
                    multiline
                    maxLength={200}
                    textAlignVertical="top"
                    value={issueDescription}
                    onChangeText={setIssueDescription}
                  />

                  <Text style={styles.characterCount}>
                    {issueDescription.length}/200
                  </Text>

                  <Pressable
                    style={styles.reportButton}
                    onPress={handleReport}
                  >
                    <Ionicons
                      name="alert-circle-outline"
                      size={17}
                      color="#FFFFFF"
                    />

                    <Text style={styles.buttonText}>
                      Report Issue
                    </Text>
                  </Pressable>
                </View>
              )}

              {/* Release Button */}
              <Pressable
                style={[
                  styles.releaseButton,
                  releasing && styles.buttonDisabled,
                ]}
                onPress={handleRelease}
                disabled={releasing}
              >
                {releasing ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons
                      name="power-outline"
                      size={18}
                      color="#FFFFFF"
                    />

                    <Text style={styles.buttonText}>
                      Release Equipment
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          </>
        ) : (
          /* No Active Session */
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="desktop-outline"
                size={42}
                color="#94A3B8"
              />
            </View>

            <Text style={styles.emptyTitle}>
              No Active Session
            </Text>

            <Text style={styles.emptyDescription}>
              You don't currently have an assigned computer.
              Go to Laboratories to select an available computer.
            </Text>

            <Pressable
              style={styles.labsButton}
              onPress={() => navigation.navigate('Labs')}
            >
              <Ionicons
                name="laptop-outline"
                size={18}
                color="#FFFFFF"
              />

              <Text style={styles.buttonText}>
                Go to Laboratories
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
    fontSize: 12,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 15,
    paddingTop: 8,
    paddingBottom: 25,
  },
  heading: {
    color: '#142D4E',
    fontSize: 20,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#718096',
    fontSize: 12,
    marginTop: 3,
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    padding: 13,
    marginBottom: 12,
    elevation: 2,
  },
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E1F7E8',
    padding: 10,
    borderRadius: 9,
    marginBottom: 10,
    gap: 8,
  },
  bannerText: {
    flex: 1,
  },
  bannerTitle: {
    color: '#24553A',
    fontSize: 10,
    fontWeight: 'bold',
  },
  inUseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#C9F2D5',
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#168344',
  },
  inUse: {
    color: '#168344',
    fontSize: 9,
    fontWeight: 'bold',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#E7EDF5',
  },
  infoIcon: {
    width: 23,
  },
  infoLabel: {
    width: '37%',
    color: '#142D4E',
    fontSize: 11,
    fontWeight: '600',
  },
  infoValue: {
    flex: 1,
    color: '#475569',
    fontSize: 11,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 14,
  },
  sectionTitle: {
    color: '#142D4E',
    fontSize: 15,
    fontWeight: 'bold',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkbox: {
    width: 17,
    height: 17,
    borderWidth: 1,
    borderColor: '#94A3B8',
    borderRadius: 3,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: '#142D4E',
    borderColor: '#142D4E',
  },
  checkboxText: {
    color: '#334155',
    fontSize: 11,
  },
  label: {
    color: '#142D4E',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  textArea: {
    minHeight: 85,
    borderWidth: 1,
    borderColor: '#CBD8E9',
    borderRadius: 8,
    padding: 10,
    color: '#142D4E',
    fontSize: 11,
    backgroundColor: '#F8FAFC',
  },
  characterCount: {
    color: '#718096',
    fontSize: 9,
    textAlign: 'right',
    marginTop: 4,
    marginBottom: 8,
  },
  reportButton: {
    backgroundColor: '#E9A12B',
    padding: 11,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  releaseButton: {
    backgroundColor: '#D71929',
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 7,
    marginTop: 5,
    minHeight: 45,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    padding: 25,
    alignItems: 'center',
    elevation: 2,
    marginTop: 5,
  },
  emptyIcon: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    color: '#142D4E',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptyDescription: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: 20,
  },
  labsButton: {
    backgroundColor: '#D71929',
    padding: 13,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
  },
});

export default ActiveSessionScreen;
