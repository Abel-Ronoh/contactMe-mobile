import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Animated,
  Dimensions,
  ScrollView,
  RefreshControl,
  Text,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Bell,
  MessageCircle,
  Sparkles,
  Clock,
  TrendingUp,
  Wifi,
  WifiOff
} from 'lucide-react-native';

import { 
  scheduleLocalNotification,
  fetchExistingMessages
} from '../services/notificationService';

const { width, height } = Dimensions.get('window');

interface Notification {
  id: string;
  type: string;
  name: string;
  email?: string;
  subject?: string;
  message?: string;
  timestamp: string;
  read: boolean;
  priority: string;
}

const parseFirestoreTimestamp = (timestamp: any): string => {
  try {
    if (!timestamp) return new Date().toISOString();
    if (timestamp.toDate && typeof timestamp.toDate === 'function') {
      return timestamp.toDate().toISOString();
    }
    if (timestamp instanceof Date) return timestamp.toISOString();
    if (typeof timestamp === 'string') {
      const date = new Date(timestamp);
      if (!isNaN(date.getTime())) return date.toISOString();
    }
    if (typeof timestamp === 'number') return new Date(timestamp).toISOString();
    return new Date().toISOString();
  } catch (error) {
    return new Date().toISOString();
  }
};

export default function HomeScreen() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState({
    totalContacts: 0,
    todayContacts: 0,
    responseRate: 95,
    avgResponseTime: '2.3h'
  });
  const [refreshing, setRefreshing] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [debugInfo, setDebugInfo] = useState('Loading...');
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected'>('disconnected');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Load messages when component mounts
  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    try {
      console.log('🔄 Loading messages...');
      setLoading(true);
      setDebugInfo('Loading messages...');

      // Load from local storage first
      try {
        const stored = await AsyncStorage.getItem('portfolio-notifications');
        if (stored) {
          const data = JSON.parse(stored);
          setNotifications(data.notifications || []);
          setStats(data.stats || stats);
          setUnreadCount(data.unreadCount || 0);
          console.log('📱 Loaded from local storage');
        }
      } catch (storageError) {
        console.log('No local storage data');
      }

      // Try to load from Firestore
      try {
        const firestoreMessages = await fetchExistingMessages();
        console.log('🔥 Firestore messages:', firestoreMessages.length);
        
        if (firestoreMessages.length > 0) {
          const newNotifications: Notification[] = firestoreMessages.map(msg => ({
            id: msg.id,
            type: 'new_message',
            name: msg.name || 'Unknown',
            email: msg.email || 'No email',
            subject: msg.subject || 'No subject',
            message: msg.message || 'No message',
            timestamp: parseFirestoreTimestamp(msg.timestamp),
            read: true,
            priority: 'medium'
          }));

          setNotifications(prev => {
            const existingIds = new Set(prev.map(n => n.id));
            const uniqueNewNotifications = newNotifications.filter(n => !existingIds.has(n.id));
            return [...uniqueNewNotifications, ...prev];
          });

          setConnectionStatus('connected');
          setDebugInfo(`Loaded ${newNotifications.length} messages`);
        } else {
          setDebugInfo('No messages in Firestore');
          setConnectionStatus('disconnected');
        }
      } catch (firestoreError) {
        console.log('Firestore load failed:', firestoreError);
        setDebugInfo('Using cached data only');
        setConnectionStatus('disconnected');
      }
      
    } catch (error) {
      console.error('Error loading messages:', error);
      setDebugInfo('Error loading messages');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      startAnimations();
    }, [])
  );

  const startAnimations = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      })
    ]).start();

    if (unreadCount > 0) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  };

  const saveNotifications = async () => {
    try {
      await AsyncStorage.setItem('portfolio-notifications', JSON.stringify({
        notifications,
        stats,
        unreadCount,
        lastSaved: new Date().toISOString()
      }));
    } catch (error) {
      console.log('Error saving notifications:', error);
    }
  };

  const updateStats = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayContacts = notifications.filter(notif => {
      try {
        const notifDate = new Date(notif.timestamp);
        return notifDate >= today;
      } catch (error) {
        return false;
      }
    }).length;

    const unread = notifications.filter(notif => !notif.read).length;

    setStats({
      totalContacts: notifications.length,
      todayContacts,
      responseRate: 95,
      avgResponseTime: '2.3h'
    });

    setUnreadCount(unread);
  };

  const markAsRead = (id: string) => {
    const updatedNotifications = notifications.map(notif =>
      notif.id === id ? { ...notif, read: true } : notif
    );
    setNotifications(updatedNotifications);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await loadMessages();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const clearAllNotifications = () => {
    Alert.alert(
      "Clear All Notifications",
      "Are you sure you want to clear all notifications?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Clear All", 
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            setNotifications([]);
            setUnreadCount(0);
            setDebugInfo('All notifications cleared');
          }
        }
      ]
    );
  };

  const testNotification = () => {
    scheduleLocalNotification(
      'Test Notification',
      'This is a test notification from your portfolio app!',
      {
        type: 'test',
        name: 'Test User',
        email: 'test@example.com',
        message: 'This is a test message'
      }
    );
  };

  const addTestMessage = () => {
    const testNotification: Notification = {
      id: `test-${Date.now()}`,
      type: 'test_message',
      name: 'Test User',
      email: 'test@example.com',
      subject: 'Test Message',
      message: 'This is a test message to show how notifications will look.',
      timestamp: new Date().toISOString(),
      read: false,
      priority: 'medium'
    };

    setNotifications(prev => [testNotification, ...prev]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  useEffect(() => {
    saveNotifications();
    updateStats();
  }, [notifications]);

  useEffect(() => {
    startAnimations();
  }, [unreadCount]);

  const SimpleHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <Sparkles size={28} color="#ff850b" />
        <View>
          <Text style={styles.title}>Portfolio Alerts</Text>
          <Text style={styles.subtitle}>Real-time messages</Text>
        </View>
      </View>
      <View style={styles.headerRight}>
        <View style={styles.connectionStatus}>
          {connectionStatus === 'connected' ? (
            <Wifi size={20} color="#4CAF50" />
          ) : (
            <WifiOff size={20} color="#ff4444" />
          )}
        </View>
        <View style={styles.bellContainer}>
          <Animated.View style={[styles.bell, { transform: [{ scale: pulseAnim }] }]}>
            <Bell size={24} color="#ff850b" />
          </Animated.View>
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );

  const SimpleStatsCard = ({ icon, value, label }: { icon: React.ReactNode, value: number, label: string }) => (
    <View style={styles.statCard}>
      <View style={styles.iconContainer}>{icon}</View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const formatTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) return 'Invalid date';
      
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / (3600000 * 24));
      
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();
    } catch (error) {
      return 'Unknown time';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff850b" />
        <Text style={styles.loadingText}>Loading your messages...</Text>
        <Text style={styles.debugText}>{debugInfo}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <SimpleHeader />

        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#ff850b']}
              tintColor="#ff850b"
            />
          }
        >
          {/* Connection Status */}
          <View style={styles.debugContainer}>
            <Text style={styles.debugText}>
              {connectionStatus === 'connected' ? '🟢 Connected' : '🔴 Offline'} - {debugInfo}
            </Text>
            <Text style={styles.debugText} onPress={loadMessages}>
              🔄 Tap to reload
            </Text>
          </View>

          {/* Stats Overview */}
          <View style={styles.statsContainer}>
            <SimpleStatsCard
              icon={<TrendingUp size={24} color="#ff850b" />}
              value={stats.totalContacts}
              label="Total Contacts"
            />
            <SimpleStatsCard
              icon={<Clock size={24} color="#ff850b" />}
              value={stats.todayContacts}
              label="Today"
            />
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonsContainer}>
            <Text style={styles.testButton} onPress={testNotification}>
              🧪 Test Notification
            </Text>
            <Text style={styles.testButton} onPress={addTestMessage}>
              📝 Add Test Message
            </Text>
          </View>

          {/* Notifications List */}
          <View style={styles.notificationsSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Bell size={20} color="#ff850b" />
                <Text style={styles.sectionTitle}>
                  Recent Contacts ({notifications.length})
                </Text>
              </View>
              {notifications.length > 0 && (
                <Text style={styles.clearButton} onPress={clearAllNotifications}>
                  Clear All
                </Text>
              )}
            </View>

            {notifications.length === 0 ? (
              <View style={styles.emptyState}>
                <MessageCircle size={64} color="#666" />
                <Text style={styles.emptyText}>
                  No messages yet
                </Text>
                <Text style={styles.emptySubtext}>
                  Messages from your portfolio will appear here
                </Text>
                <Text style={styles.testButton} onPress={addTestMessage}>
                  Add Test Message to Preview
                </Text>
              </View>
            ) : (
              notifications.map((notification) => (
                <View 
                  key={notification.id} 
                  style={[
                    styles.notificationCard,
                    !notification.read && styles.unreadNotification
                  ]}
                  onTouchEnd={() => markAsRead(notification.id)}
                >
                  <View style={styles.notificationHeader}>
                    <Text style={styles.notificationName}>{notification.name}</Text>
                    <Text style={styles.notificationTime}>
                      {formatTime(notification.timestamp)}
                    </Text>
                  </View>
                  <Text style={styles.notificationEmail}>{notification.email}</Text>
                  {notification.subject && notification.subject !== 'No subject' && (
                    <Text style={styles.notificationSubject}>{notification.subject}</Text>
                  )}
                  <Text style={styles.notificationMessage} numberOfLines={3}>
                    {notification.message}
                  </Text>
                  {!notification.read && (
                    <View style={styles.unreadIndicator} />
                  )}
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#073737',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#073737',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    color: '#ff850b',
    fontSize: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  debugContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
    marginTop: 10,
  },
  debugText: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 4,
  },
  content: {
    flex: 1,
    zIndex: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#073737',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  connectionStatus: {
    padding: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  subtitle: {
    fontSize: 14,
    color: '#ff850b',
    fontWeight: '500',
  },
  bellContainer: {
    position: 'relative',
  },
  bell: {
    padding: 8,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#ff4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#073737',
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#ccc',
    textAlign: 'center',
  },
  buttonsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 8,
  },
  testButton: {
    backgroundColor: '#ff850b',
    color: 'white',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
  },
  notificationsSection: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  clearButton: {
    color: '#ff4444',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  notificationCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ff850b',
    position: 'relative',
  },
  unreadNotification: {
    backgroundColor: 'rgba(255, 133, 11, 0.1)',
    borderLeftColor: '#ff850b',
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  notificationName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
  },
  notificationTime: {
    fontSize: 12,
    color: '#888',
  },
  notificationEmail: {
    fontSize: 12,
    color: '#ff850b',
    marginBottom: 4,
  },
  notificationSubject: {
    fontSize: 14,
    color: '#ccc',
    fontWeight: '600',
    marginBottom: 8,
  },
  notificationMessage: {
    fontSize: 13,
    color: '#ccc',
    lineHeight: 18,
  },
  unreadIndicator: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ff850b',
  },
});