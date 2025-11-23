import { useState, useEffect } from 'react';
import { Text, View, StyleSheet, Button, Alert } from 'react-native';
import NotifLink from 'react-native-notiflink';

export default function App() {
  const [status, setStatus] = useState('Initializing...');

  useEffect(() => {
    NotifLink.configure({
      onDeepLink: (link) => {
        Alert.alert('Deep Link Received', link.url);
      },
      onNotificationOpened: (notification) => {
        Alert.alert('Notification Opened', notification.title || 'No title');
      },
    });
    setStatus('Ready');
  }, []);

  const handleRequestPermissions = async () => {
    const granted = await NotifLink.requestPermissions();
    Alert.alert('Permissions', granted ? 'Granted' : 'Denied');
  };

  const handleShowNotification = async () => {
    try {
      await NotifLink.showLocalNotification({
        title: 'Test Notification',
        body: 'This is a test notification from NotifLink',
        deepLink: 'notiflink://test',
      });
      Alert.alert('Success', 'Notification sent');
    } catch (error) {
      Alert.alert('Error', String(error));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>react-native-notiflink</Text>
      <Text style={styles.status}>{status}</Text>
      <View style={styles.buttonContainer}>
        <Button
          title="Request Permissions"
          onPress={handleRequestPermissions}
        />
        <Button title="Show Notification" onPress={handleShowNotification} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  status: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  buttonContainer: {
    gap: 10,
    width: '100%',
  },
});
