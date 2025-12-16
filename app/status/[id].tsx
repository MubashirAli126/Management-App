import { AppHeader } from '@/components/AppHeader';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

interface StatusItem {
  name: string;
  status: 'ok' | 'unknown' | 'error';
}

export default function GameStatusDetailScreen() {
  const params = useLocalSearchParams<{ id?: string; gameName?: string }>();
  const router = useRouter();
  const gameName = params.gameName || 'Game';

  // Mock status items - in real implementation, fetch from API
  const statusItems: StatusItem[] = [
    { name: 'Login', status: 'unknown' },
    { name: 'Redeem', status: 'ok' },
    { name: 'Recharge', status: 'ok' },
    { name: 'New Account', status: 'unknown' },
    { name: 'Password Reset', status: 'unknown' },
  ];

  const getStatusIcon = (status: StatusItem['status']) => {
    switch (status) {
      case 'ok':
        return <Ionicons name="checkmark-circle" size={24} color="#22c55e" />;
      case 'error':
        return <Ionicons name="close-circle" size={24} color="#ef4444" />;
      default:
        return <Ionicons name="help-circle" size={24} color="#f59e0b" />;
    }
  };

  return (
    <ThemedView style={styles.container}>
      <AppHeader title={gameName} />
      <View style={styles.content}>
        {/* Header Actions */}
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              // Handle edit action
            }}>
            <Ionicons name="pencil" size={20} color="#6b7280" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              // Handle status action
            }}>
            <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              // Handle dropdown action
            }}>
            <Ionicons name="chevron-down" size={20} color="#6b7280" />
          </TouchableOpacity>
        </View>

        {/* Status Items List */}
        <View style={styles.statusList}>
          {statusItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.statusItem}
              activeOpacity={0.7}>
              <View style={styles.statusItemContent}>
                <ThemedText style={styles.statusItemName}>{item.name}</ThemedText>
                <View style={styles.statusIconContainer}>
                  {getStatusIcon(item.status)}
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  actionButton: {
    padding: 8,
  },
  statusList: {
    gap: 12,
  },
  statusItem: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    overflow: 'hidden',
  },
  statusItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  statusItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  statusIconContainer: {
    padding: 4,
  },
});

