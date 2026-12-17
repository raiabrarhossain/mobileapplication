// src/components/TeamAvatar.js
import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  LinearGradient as SvgGradient,
  Stop,
  Circle,
  Path,
  Rect,
  G,
} from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';

const AVATAR_THEMES = {
  doctor: {
    grad: ['#0B2265', '#1D4ED8'],
    suit: '#FFFFFF',
    shirt: '#DBEAFE',
    tie: '#0B2265',
    skin: '#F3C6A5',
    hair: '#1E293B',
    glasses: true,
    stethoscope: true,
    badgeIcon: null,
  },
  scientist: {
    grad: ['#1E3A8A', '#0284C7'],
    suit: '#1E293B',
    shirt: '#F8FAFC',
    tie: '#2563EB',
    skin: '#EEBE9B',
    hair: '#0F172A',
    glasses: true,
    stethoscope: false,
    badgeIcon: 'code-slash',
    badgeColor: '#2563EB',
  },
  support: {
    grad: ['#B45309', '#F59E0B'],
    suit: '#1E293B',
    shirt: '#FEF3C7',
    tie: null,
    skin: '#F1C29D',
    hair: '#1E293B',
    headset: true,
    badgeIcon: null,
  },
  hardware: {
    grad: ['#991B1B', '#DC2626'],
    suit: '#334155',
    shirt: '#FEE2E2',
    tie: null,
    skin: '#EBB892',
    hair: '#0F172A',
    badgeIcon: 'hardware-chip',
    badgeColor: '#DC2626',
  },
  network: {
    grad: ['#065F46', '#10B981'],
    suit: '#0F172A',
    shirt: '#D1FAE5',
    tie: '#059669',
    skin: '#F3C6A5',
    hair: '#1E293B',
    badgeIcon: 'wifi',
    badgeColor: '#059669',
  },
  developer: {
    grad: ['#4C1D95', '#2D9CDB'],
    suit: '#1E1B4B',
    shirt: '#E0F2FE',
    tie: null,
    skin: '#F4C9A8',
    hair: '#111827',
    glasses: true,
    badgeIcon: 'phone-portrait',
    badgeColor: '#7C3AED',
  },
};

function TeamAvatar({ variant = 'developer', size = 56, verified = false }) {
  const cfg = AVATAR_THEMES[variant] || AVATAR_THEMES.developer;
  const gradId = `av_bg_${variant}`;

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Defs>
          <SvgGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={cfg.grad[0]} />
            <Stop offset="100%" stopColor={cfg.grad[1]} />
          </SvgGradient>
        </Defs>

        {/* Outer circular gradient backdrop */}
        <Circle cx="32" cy="32" r="31" fill={`url(#${gradId})`} />
        {/* Subtle inner specular ring */}
        <Circle cx="32" cy="32" r="29" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" fill="none" />

        {/* Shoulders / Suit */}
        <Path
          d="M11 58 C12 45, 20 40, 32 40 C44 40, 52 45, 53 58 Z"
          fill={cfg.suit}
        />
        {/* Inner shirt V */}
        <Path d="M25 40 L32 52 L39 40 Z" fill={cfg.shirt} />
        {/* Optional Tie */}
        {cfg.tie && (
          <Path d="M30.5 41 L33.5 41 L34.2 50 L32 54 L29.8 50 Z" fill={cfg.tie} />
        )}

        {/* Doctor Stethoscope */}
        {cfg.stethoscope && (
          <Path
            d="M21 43 C20 51, 25 56, 32 56 C39 56, 44 51, 43 43"
            stroke="#0284C7"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
        )}

        {/* Neck */}
        <Rect x="27.5" y="34" width="9" height="8" rx="3.5" fill={cfg.skin} />

        {/* Head & Hair */}
        <Circle cx="32" cy="24" r="12.5" fill={cfg.skin} />
        {/* Styled executive hair */}
        <Path
          d="M19.5 23 C19.5 14, 25 10, 32 10 C39 10, 44.5 14, 44.5 23 C43 18, 39 16, 32 16 C25 16, 21 18, 19.5 23 Z"
          fill={cfg.hair}
        />

        {/* Eyes */}
        <Circle cx="27.5" cy="24.5" r="1.4" fill="#1E293B" />
        <Circle cx="36.5" cy="24.5" r="1.4" fill="#1E293B" />
        {/* Warm professional smile */}
        <Path
          d="M28.5 29.5 Q32 32 35.5 29.5"
          stroke="#8D5524"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Optional Glasses */}
        {cfg.glasses && (
          <G stroke="#1E293B" strokeWidth="1.4" fill="rgba(255,255,255,0.18)">
            <Rect x="23" y="21.5" width="7.8" height="5.6" rx="2" />
            <Rect x="33.2" y="21.5" width="7.8" height="5.6" rx="2" />
            <Path d="M30.8 24 L33.2 24" fill="none" />
          </G>
        )}

        {/* Optional Support Headset */}
        {cfg.headset && (
          <G>
            <Path
              d="M18.5 24 C18.5 13, 45.5 13, 45.5 24"
              stroke="#0F172A"
              strokeWidth="2.4"
              fill="none"
            />
            <Rect x="16.5" y="21" width="4" height="8" rx="2" fill="#0F172A" />
            <Rect x="43.5" y="21" width="4" height="8" rx="2" fill="#0F172A" />
            <Path d="M18.5 28 Q21 33 27 32" stroke="#38BDF8" strokeWidth="1.6" fill="none" />
          </G>
        )}
      </Svg>

      {/* Optional specialty mini-pill OR verified green shield badge on avatar bottom-right */}
      {verified ? (
        <View style={styles.verifiedBadge}>
          <Ionicons name="checkmark" size={11} color="#FFFFFF" />
        </View>
      ) : cfg.badgeIcon ? (
        <View style={[styles.roleBadge, { backgroundColor: cfg.badgeColor || '#2563EB' }]}>
          <Ionicons name={cfg.badgeIcon} size={10} color="#FFFFFF" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#0F172A',
    shadowOpacity: 0.16,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 19,
    height: 19,
    borderRadius: 9.5,
    backgroundColor: '#16A34A',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  roleBadge: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 19,
    height: 19,
    borderRadius: 9.5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default React.memo(TeamAvatar);
