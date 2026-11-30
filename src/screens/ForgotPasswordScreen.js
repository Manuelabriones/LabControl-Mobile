import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';

import {
  LockKeyhole,
  ShieldCheck,
  ArrowLeft,
  Headset,
} from 'lucide-react-native';

const ForgotPasswordScreen = ({ navigation }) => {
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>

        {/* Icono de seguridad */}
        <View style={styles.iconContainer}>
          <LockKeyhole size={46} color="#D71929" />
        </View>

        {/* Título y descripción */}
        <Text style={styles.heading}>Forgot Password?</Text>

        <Text style={styles.description}>
          Don't worry! If you have forgotten your password,
          you can contact your system administrator for assistance.
        </Text>

        {/* Información de recuperación */}
        <View style={styles.infoContainer}>
          <View style={styles.infoHeader}>
            <Headset size={20} color="#142D4E" />
            <Text style={styles.infoTitle}>
              Need help accessing your account?
            </Text>
          </View>

          <Text style={styles.infoText}>
            Please contact your LabControl administrator to
            request a password reset.
          </Text>
        </View>

        {/* Aviso de seguridad */}
        <View style={styles.securityContainer}>
          <ShieldCheck size={23} color="#B45309" />

          <Text style={styles.securityText}>
            For your security, password changes must be
            handled by an authorized administrator.
          </Text>
        </View>

        {/* Regresar al Login */}
        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('Login')}
        >
          <ArrowLeft size={19} color="#FFFFFF" />

          <Text style={styles.buttonText}>
            Back to Sign In
          </Text>
        </Pressable>

      </View>

      <Text style={styles.footer}>LabControl © 2026</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#F4F6FA',
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 35,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 22,
    paddingVertical: 30,
    elevation: 3,
  },
  iconContainer: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: '#FDECEF',
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  heading: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#142D4E',
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 25,
  },
  infoContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 18,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  infoTitle: {
    color: '#142D4E',
    fontSize: 13,
    fontWeight: 'bold',
    flex: 1,
  },
  infoText: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 19,
  },
  securityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    borderRadius: 9,
    padding: 13,
    marginBottom: 25,
    gap: 10,
  },
  securityText: {
    flex: 1,
    color: '#92400E',
    fontSize: 11,
    lineHeight: 17,
  },
  button: {
    height: 48,
    backgroundColor: '#D71929',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 9,
    elevation: 2,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  footer: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 22,
  },
});

export default ForgotPasswordScreen;
