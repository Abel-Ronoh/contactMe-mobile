import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
} from 'react-native';
import { Bell, Sparkles, Zap, Trash2 } from 'lucide-react-native';

interface HeaderProps {
  unreadCount: number;
  pulseAnim: Animated.Value;
  onClearAll: () => void;
}

const Header: React.FC<HeaderProps> = ({ unreadCount, pulseAnim, onClearAll }) => {
  return (
    <View style={styles.header}>
      {/* Animated Background Glow */}
      <View style={styles.headerGlow} />
      
      <View style={styles.headerContent}>
        {/* Left Section - Logo & Title */}
        <View style={styles.headerLeft}>
          <View style={styles.logoContainer}>
            <Sparkles size={28} color="#ff850b" />
            <View style={styles.logoPulse} />
          </View>
          <View>
            <Text style={styles.title}>Portfolio Pulse</Text>
            <Text style={styles.subtitle}>
              {unreadCount > 0 ? `${unreadCount} new connections` : 'Awaiting opportunities'}
            </Text>
          </View>
        </View>
        
        {/* Right Section - Actions */}
        <View style={styles.headerRight}>
          {unreadCount > 0 && (
            <TouchableOpacity 
              style={styles.clearButton}
              onPress={onClearAll}
            >
              <Trash2 size={16} color="#ff850b" />
              <Text style={styles.clearText}>Clear</Text>
            </TouchableOpacity>
          )}
          
          {/* Animated Notification Bell */}
          <View style={styles.bellContainer}>
            <Animated.View 
              style={[
                styles.bellWrapper,
                { transform: [{ scale: pulseAnim }] }
              ]}
            >
              <View style={styles.bellBackground}>
                <Bell size={24} color="#ff850b" />
              </View>
              
              {/* Notification Count Badge */}
              {unreadCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Text>
                  <View style={styles.badgePulse} />
                </View>
              )}
            </Animated.View>
            
            {/* Connection Status Dot */}
            <View style={styles.statusIndicator}>
              <View style={[styles.statusDot, { backgroundColor: unreadCount > 0 ? '#4CAF50' : '#ff850b' }]} />
              <Text style={styles.statusText}>
                {unreadCount > 0 ? 'Live' : 'Ready'}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#073737',
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
  },
  headerGlow: {
    position: 'absolute',
    top: -100,
    left: '50%',
    marginLeft: -150,
    width: 300,
    height: 200,
    backgroundColor: '#ff850b',
    opacity: 0.1,
    borderRadius: 150,
    transform: [{ scaleY: 0.5 }],
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoContainer: {
    position: 'relative',
  },
  logoPulse: {
    position: 'absolute',
    top: -5,
    left: -5,
    right: -5,
    bottom: -5,
    backgroundColor: '#ff850b',
    borderRadius: 20,
    opacity: 0.3,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 12,
    color: '#ff850b',
    fontWeight: '500',
    opacity: 0.8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255, 133, 11, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 133, 11, 0.3)',
  },
  clearText: {
    color: '#ff850b',
    fontSize: 12,
    fontWeight: '600',
  },
  bellContainer: {
    alignItems: 'center',
  },
  bellWrapper: {
    position: 'relative',
    padding: 8,
  },
  bellBackground: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 133, 11, 0.3)',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#ff4444',
    borderRadius: 12,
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
  badgePulse: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    backgroundColor: '#ff4444',
    borderRadius: 14,
    opacity: 0.5,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 10,
    color: '#ccc',
    fontWeight: '500',
  },
});

export default Header;