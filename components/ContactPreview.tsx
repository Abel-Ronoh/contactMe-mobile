import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { User, Clock, MessageCircle, Star, MapPin } from 'lucide-react-native';

interface Notification {
  id: string;
  type: string;
  name: string;
  email?: string;
  message?: string;
  timestamp: string;
  read: boolean;
  priority: string;
}

interface ContactPreviewProps {
  notifications: Notification[];
}

const ContactPreview: React.FC<ContactPreviewProps> = ({ notifications }) => {
  const slideAnims = useRef(
    notifications.map(() => new Animated.Value(50))
  ).current;
  const fadeAnims = useRef(
    notifications.map(() => new Animated.Value(0))
  ).current;

  React.useEffect(() => {
    notifications.forEach((_, index) => {
      Animated.parallel([
        Animated.timing(slideAnims[index], {
          toValue: 0,
          duration: 600,
          delay: index * 200,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnims[index], {
          toValue: 1,
          duration: 600,
          delay: index * 200,
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [notifications]);

  const formatTime = (timestamp: string) => {
    const time = new Date(timestamp);
    return time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      'high': '#ff4444',
      'medium': '#ff850b',
      'low': '#4CAF50',
    };
    return colors[priority as keyof typeof colors] || colors.medium;
  };

  if (notifications.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MessageCircle size={18} color="#ff850b" />
          <Text style={styles.title}>Active Conversations</Text>
        </View>
        <View style={styles.counter}>
          <Text style={styles.counterText}>
            {notifications.length} ongoing
          </Text>
        </View>
      </View>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {notifications.map((notification, index) => (
          <Animated.View
            key={notification.id}
            style={[
              styles.previewCard,
              {
                opacity: fadeAnims[index],
                transform: [{ translateX: slideAnims[index] }],
              },
            ]}
          >
            {/* Priority Glow */}
            <View 
              style={[
                styles.priorityGlow,
                { backgroundColor: `${getPriorityColor(notification.priority)}20` }
              ]} 
            />
            
            <TouchableOpacity style={styles.cardContent} activeOpacity={0.8}>
              {/* Avatar with Status */}
              <View style={styles.avatarSection}>
                <View 
                  style={[
                    styles.avatar,
                    { backgroundColor: `${getPriorityColor(notification.priority)}20` }
                  ]}
                >
                  <Text 
                    style={[
                      styles.avatarText,
                      { color: getPriorityColor(notification.priority) }
                    ]}
                  >
                    {getInitials(notification.name)}
                  </Text>
                  
                  {/* Online Status */}
                  <View 
                    style={[
                      styles.statusDot,
                      { backgroundColor: getPriorityColor(notification.priority) }
                    ]}
                  />
                </View>
                
                {/* Priority Star */}
                {notification.priority === 'high' && (
                  <View style={styles.priorityStar}>
                    <Star size={10} color="#ff850b" fill="#ff850b" />
                  </View>
                )}
              </View>

              {/* Contact Info */}
              <View style={styles.infoSection}>
                <Text style={styles.contactName} numberOfLines={1}>
                  {notification.name.split(' ')[0]}
                </Text>
                <Text style={styles.contactCompany} numberOfLines={1}>
                  {notification.email?.split('@')[1] || 'New Connection'}
                </Text>
                
                <View style={styles.timeContainer}>
                  <Clock size={10} color="#666" />
                  <Text style={styles.time}>
                    {formatTime(notification.timestamp)}
                  </Text>
                </View>
              </View>

              {/* Message Preview */}
              {notification.message && (
                <View style={styles.messagePreview}>
                  <MessageCircle size={10} color="#666" />
                  <Text style={styles.messageText} numberOfLines={1}>
                    {notification.message}
                  </Text>
                </View>
              )}

              {/* Connection Strength */}
              <View style={styles.connectionMeter}>
                <View style={styles.meterLabels}>
                  <Text style={styles.meterText}>Connection</Text>
                  <Text style={styles.meterValue}>
                    {notification.priority === 'high' ? 'Strong' : 
                     notification.priority === 'medium' ? 'Medium' : 'Light'}
                  </Text>
                </View>
                <View style={styles.meterBar}>
                  <View 
                    style={[
                      styles.meterFill,
                      { 
                        width: notification.priority === 'high' ? '100%' : 
                              notification.priority === 'medium' ? '70%' : '40%',
                        backgroundColor: getPriorityColor(notification.priority)
                      }
                    ]}
                  />
                </View>
              </View>
            </TouchableOpacity>
          </Animated.View>
        ))}
        
        {/* Add More Card */}
        <TouchableOpacity style={styles.addCard}>
          <View style={styles.addIcon}>
            <Text style={styles.addText}>+</Text>
          </View>
          <Text style={styles.addLabel}>View All</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  counter: {
    backgroundColor: 'rgba(255, 133, 11, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 133, 11, 0.3)',
  },
  counterText: {
    fontSize: 10,
    color: '#ff850b',
    fontWeight: '600',
  },
  scrollContent: {
    gap: 12,
    paddingRight: 20,
  },
  previewCard: {
    width: 160,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    position: 'relative',
    overflow: 'hidden',
  },
  priorityGlow: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: 25,
  },
  cardContent: {
    padding: 16,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 12,
    position: 'relative',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    position: 'relative',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.9)',
  },
  priorityStar: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 8,
    padding: 2,
  },
  infoSection: {
    alignItems: 'center',
    marginBottom: 8,
  },
  contactName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 2,
  },
  contactCompany: {
    fontSize: 11,
    color: '#ff850b',
    marginBottom: 6,
    textAlign: 'center',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  time: {
    fontSize: 10,
    color: '#666',
  },
  messagePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
  },
  messageText: {
    fontSize: 10,
    color: '#ccc',
    flex: 1,
  },
  connectionMeter: {
    marginTop: 'auto',
  },
  meterLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  meterText: {
    fontSize: 9,
    color: '#666',
  },
  meterValue: {
    fontSize: 9,
    color: '#ccc',
    fontWeight: '600',
  },
  meterBar: {
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    borderRadius: 2,
  },
  addCard: {
    width: 80,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  addIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 133, 11, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'rgba(255, 133, 11, 0.3)',
  },
  addText: {
    fontSize: 18,
    color: '#ff850b',
    fontWeight: 'bold',
  },
  addLabel: {
    fontSize: 11,
    color: '#ccc',
    textAlign: 'center',
  },
});

export default ContactPreview;