import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Animated,
} from 'react-native';
import { Mail, Phone, Calendar, Zap, MessageCircle, Rocket } from 'lucide-react-native';

const QuickActions = () => {
  const scaleAnims = useRef([
    new Animated.Value(0.8),
    new Animated.Value(0.8),
    new Animated.Value(0.8),
    new Animated.Value(0.8),
  ]).current;

  const actions = [
    {
      icon: <Mail size={22} color="#ff850b" />,
      label: 'Quick Reply',
      description: 'Send email',
      action: () => Linking.openURL('mailto:abellronoh@gmail.com'),
      color: '#ff850b',
    },
    {
      icon: <Phone size={22} color="#4CAF50" />,
      label: 'Call Back',
      description: 'Make call',
      action: () => Linking.openURL('tel:+254794140776'),
      color: '#4CAF50',
    },
    {
      icon: <Calendar size={22} color="#2196F3" />,
      label: 'Schedule',
      description: 'Book meeting',
      action: () => Linking.openURL('https://calendly.com'),
      color: '#2196F3',
    },
    {
      icon: <Rocket size={22} color="#9C27B0" />,
      label: 'Portfolio',
      description: 'View work',
      action: () => Linking.openURL('https://your-portfolio.com'),
      color: '#9C27B0',
    },
  ];

  const handlePressIn = (index: number) => {
    Animated.spring(scaleAnims[index], {
      toValue: 0.9,
      tension: 50,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = (index: number) => {
    Animated.spring(scaleAnims[index], {
      toValue: 1,
      tension: 50,
      friction: 3,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Zap size={20} color="#ff850b" />
        <Text style={styles.title}>Quick Connect</Text>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>4 actions</Text>
        </View>
      </View>

      <View style={styles.actionsGrid}>
        {actions.map((action, index) => (
          <Animated.View
            key={index}
            style={[
              styles.actionWrapper,
              {
                transform: [{ scale: scaleAnims[index] }],
              },
            ]}
          >
            <TouchableOpacity
              style={styles.actionButton}
              onPressIn={() => handlePressIn(index)}
              onPressOut={() => handlePressOut(index)}
              onPress={action.action}
              activeOpacity={0.8}
            >
              {/* Background Glow */}
              <View 
                style={[
                  styles.actionGlow,
                  { backgroundColor: `${action.color}15` }
                ]} 
              />
              
              {/* Icon Container */}
              <View 
                style={[
                  styles.iconContainer,
                  { backgroundColor: `${action.color}10` }
                ]}
              >
                <View 
                  style={[
                    styles.iconBackground,
                    { backgroundColor: `${action.color}20` }
                  ]}
                />
                {action.icon}
              </View>

              {/* Text Content */}
              <View style={styles.textContainer}>
                <Text style={styles.actionLabel}>{action.label}</Text>
                <Text style={styles.actionDescription}>{action.description}</Text>
              </View>

              {/* Action Indicator */}
              <View 
                style={[
                  styles.actionIndicator,
                  { backgroundColor: action.color }
                ]}
              >
                <View style={styles.indicatorPulse} />
              </View>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>

      {/* Floating Action */}
      <View style={styles.floatingAction}>
        <TouchableOpacity 
          style={styles.floatingButton}
          onPress={() => Linking.openURL('mailto:abellronoh@gmail.com?subject=Quick%20Connect&body=Hi%20Abel,%20I%20saw%20your%20portfolio...')}
        >
          <MessageCircle size={20} color="white" />
          <Text style={styles.floatingText}>Quick Message</Text>
        </TouchableOpacity>
      </View>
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
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
  },
  headerBadge: {
    backgroundColor: 'rgba(255, 133, 11, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 133, 11, 0.3)',
  },
  headerBadgeText: {
    fontSize: 10,
    color: '#ff850b',
    fontWeight: '600',
  },
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  actionWrapper: {
    flex: 1,
  },
  actionButton: {
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    position: 'relative',
    overflow: 'hidden',
    minHeight: 120,
  },
  actionGlow: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: 25,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    position: 'relative',
  },
  iconBackground: {
    position: 'absolute',
    top: -5,
    left: -5,
    right: -5,
    bottom: -5,
    borderRadius: 30,
  },
  textContainer: {
    alignItems: 'center',
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
    textAlign: 'center',
  },
  actionDescription: {
    fontSize: 11,
    color: '#ccc',
    textAlign: 'center',
    opacity: 0.8,
  },
  actionIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  indicatorPulse: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: 6,
    backgroundColor: 'inherit',
    opacity: 0.5,
  },
  floatingAction: {
    marginTop: 16,
  },
  floatingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(255, 133, 11, 0.2)',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 133, 11, 0.3)',
  },
  floatingText: {
    color: '#ff850b',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default QuickActions;