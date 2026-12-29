import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '../theme';

type Props = {
  onOpenSettings: () => void;
  onCheckAgain: () => void;
  checking: boolean;
};

/**
 * Shown until the user grants notification access in system settings.
 * It explains why the access is needed and what happens to the data.
 */
export function OnboardingScreen({
  onOpenSettings,
  onCheckAgain,
  checking,
}: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>NotifVault</Text>
        </View>

        <Text style={styles.heading}>
          Never lose an important notification again.
        </Text>
        <Text style={styles.lead}>
          NotifVault keeps a copy of every notification on your phone, even
          after you clear your notification shade.
        </Text>

        <View style={styles.steps}>
          <Step
            number="1"
            title="Allow notification access"
            text="Android sends a copy of each new notification to NotifVault. It is the same access smartwatch apps ask for."
          />
          <Step
            number="2"
            title="Use your phone as usual"
            text="NotifVault saves the app, title, text and time of each notification."
          />
          <Step
            number="3"
            title="Read your history anytime"
            text="Search it, filter it by app, and star the ones that matter."
          />
        </View>

        <View style={styles.privacy}>
          <Text style={styles.privacyTitle}>Private by design</Text>
          <Text style={styles.privacyText}>
            Everything stays on this phone. Nothing is uploaded. No account is
            needed.
          </Text>
        </View>

        <Pressable
          onPress={onOpenSettings}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.primaryPressed,
          ]}
          accessibilityRole="button">
          <Text style={styles.primaryText}>
            Open notification access settings
          </Text>
        </Pressable>

        <Pressable
          onPress={onCheckAgain}
          disabled={checking}
          style={({ pressed }) => [
            styles.secondaryButton,
            pressed && styles.secondaryPressed,
          ]}
          accessibilityRole="button">
          <Text style={styles.secondaryText}>
            {checking ? 'Checking…' : 'I granted access — check again'}
          </Text>
        </Pressable>

        <Text style={styles.hint}>
          On the next screen, find NotifVault and turn it on. On some phones
          it is under Settings → Notifications → Special app access →
          Notification access. Android may warn that the app can read
          notifications. That access is what makes the vault work.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Step({
  number,
  title,
  text,
}: {
  number: string;
  title: string;
  text: string;
}) {
  return (
    <View style={styles.step}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{number}</Text>
      </View>
      <View style={styles.stepBody}>
        <Text style={styles.stepTitle}>{title}</Text>
        <Text style={styles.stepText}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accentSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accent,
    letterSpacing: 0.3,
  },
  heading: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    color: colors.ink,
    marginTop: spacing.lg,
    letterSpacing: -0.4,
  },
  lead: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkSoft,
    marginTop: spacing.md,
  },
  steps: {
    marginTop: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  step: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    marginTop: 1,
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accent,
  },
  stepBody: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  stepText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkSoft,
    marginTop: 2,
  },
  privacy: {
    marginTop: spacing.lg,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  privacyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.accent,
  },
  privacyText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkSoft,
    marginTop: 2,
  },
  primaryButton: {
    marginTop: spacing.xl,
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  primaryPressed: {
    opacity: 0.85,
  },
  primaryText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.onAccent,
  },
  secondaryButton: {
    marginTop: spacing.sm,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  secondaryPressed: {
    backgroundColor: colors.pressed,
  },
  secondaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.accent,
  },
  hint: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
    marginTop: spacing.md,
    textAlign: 'center',
  },
});
