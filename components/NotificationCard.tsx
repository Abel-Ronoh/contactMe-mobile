import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
} from 'react-native';
import { Mail, User, MessageCircle, Clock, Star, ExternalLink, Heart } from 'lucide-react-native';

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

interface NotificationCardProps {
  notification: Notification;
  onPress: (id: string) => void;
  index: number;
}

const NotificationCard: React.FC<NotificationCardProps> = ({ notification, onPress, index }) => {
  const slideAnim = useRef(new Animated.Value(100)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        delay: index * 120,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        delay: index * 120,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        delay: index * 120,
        useNativeDriver: true,
      }),
      Animated.timing(glowAnim, {
        toValue: 1,
        duration: 1000,
        delay: index * 120 + 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const getIcon = (type: string) => {
    const icons = {
      'high-priority': <Star size={20} color="#ff4444" />,
      'collaboration': <User size={20} color="#ff850b" />,
      'partnership': <Heart size={20} color="#ff4444" />,
      'default': <Mail size={20} color="#ff850b" />,
    };
    return icons[type as keyof typeof icons] || icons.default;
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      'high': '#ff4444',
      'medium': '#ff850b',
      'low': '#4CAF50',
    };
    return colors[priority as keyof typeof colors] || colors.medium;
  };

  const getCardGradient = (priority: string) => {
    const gradients = {
      'high': ['#1a0f0f', '#2a1515'],
      'medium': ['#0f1a1a', '#152a2a'],
      'low': ['#0f1a0f', '#152a15'],
    };
    return gradients[priority as keyof typeof gradients] || gradients.medium;
  };

  const formatTime = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now.getTime() - time.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return time.toLocaleDateString();
  };

  const gradient = getCardGradient(notification.priority);
  const priorityColor = getPriorityColor(notification.priority);

  return (
    <Animated.View
      style={[
        styles.cardContainer,
        {
          opacity: fadeAnim,
          transform: [
            { translateX: slideAnim },
            { scale: scaleAnim }
          ],
        },
      ]}
    >
      {/* Animated Glow Effect */}
      <Animated.View
        style={[
          styles.cardGlow,
          {
            opacity: glowAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.1],
            }),
            backgroundColor: priorityColor,
          },
        ]}
      />
      
      <TouchableOpacity 
        onPress={() => onPress(notification.id)}
        style={[
          styles.card,
          {
            backgroundColor: gradient[0],
            borderLeftColor: priorityColor,
          },
        ]}
        activeOpacity={0.8}
      >
        {/* Priority Indicator Bar */}
        <View style={[styles.priorityBar, { backgroundColor: priorityColor }]} />
        
        <View style={styles.cardContent}>
          {/* Header Section */}
          <View style={styles.cardHeader}>
            <View style={styles.headerLeft}>
              <View style={[styles.iconContainer, { backgroundColor: `${priorityColor}20` }]}>
                {getIcon(notification.type)}
              </View>
              
              <View style={styles.headerText}>
                <Text style={styles.name} numberOfLines={1}>
                  {notification.name}
                </Text>
                <Text style={styles.email} numberOfLines={1}>
                  {notification.email}
                </Text>
              </View>
            </View>
            
            <View style={styles.headerRight}>
              <View style={styles.timeContainer}>
                <Clock size={12} color="#666" />
                <Text style={styles.time}>
                  {formatTime(notification.timestamp)}
                </Text>
              </View>
              <ExternalLink size={14} color="#666" />
            </View>
          </View>

          {/* Message Section */}
          {notification.message && (
            <View style={styles.messageContainer}>
              <MessageCircle size={14} color="#666" />
              <Text style={styles.message} numberOfLines={2}>
                {notification.message}
              </Text>
            </View>
          )}

          {/* Footer Section */}
          <View style={styles.cardFooter}>
            <View style={styles.tagsContainer}>
              <View style={[styles.tag, { backgroundColor: `${priorityColor}20` }]}>
                <Text style={[styles.tagText, { color: priorityColor }]}>
                  {notification.priority} priority
                </Text>
              </View>
              <View style={styles.tag}>
                <Text style={styles.tagText}>
                  {notification.type}
                </Text>
              </View>
            </View>
            
            {!notification.read && (
              <View style={[styles.unreadDot, { backgroundColor: priorityColor }]}>
                <View style={styles.unreadPulse} />
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  cardGlow: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: 20,
  },
  card: {
    borderRadius: 20,
    borderLeftWidth: 6,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  priorityBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  cardContent: {
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    flex: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerText: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#ff850b',
    fontWeight: '500',
  },
  headerRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  time: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
  },
  message: {
    flex: 1,
    fontSize: 14,
    color: '#ccc',
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
  },
  tagText: {
    fontSize: 11,
    color: '#ccc',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  unreadDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    position: 'relative',
  },
  unreadPulse: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    backgroundColor: 'inherit',
    borderRadius: 8,
    opacity: 0.5,
  },
});

export default NotificationCard;