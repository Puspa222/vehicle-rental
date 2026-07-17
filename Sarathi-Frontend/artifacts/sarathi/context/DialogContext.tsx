/**
 * DialogContext — cross-platform replacement for React Native's Alert.alert().
 *
 * Usage:
 *   const dialog = useDialog();
 *
 *   // Simple info / error / success toast
 *   dialog.alert('Login Failed', 'Wrong credentials');
 *   dialog.alert('OTP Sent', 'Check your inbox', { variant: 'success' });
 *
 *   // Confirmation
 *   dialog.confirm({
 *     title: 'Sign Out',
 *     message: 'Are you sure?',
 *     confirmLabel: 'Sign Out',
 *     variant: 'destructive',
 *     onConfirm: () => logout(),
 *   });
 */

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  ReactNode,
} from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  Animated,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';

// ── Types ────────────────────────────────────────────────────────────────────

export type AlertVariant = 'default' | 'success' | 'error' | 'warning';
export type ConfirmVariant = 'default' | 'destructive';

interface AlertOptions {
  variant?: AlertVariant;
  onDismiss?: () => void;
}

interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** destructive = red confirm button */
  variant?: ConfirmVariant;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
}

interface DialogState {
  visible: boolean;
  mode: 'alert' | 'confirm';
  title: string;
  message?: string;
  variant: AlertVariant | ConfirmVariant;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
  onDismiss?: () => void;
}

interface DialogContextValue {
  alert: (title: string, message?: string, options?: AlertOptions) => void;
  confirm: (options: ConfirmOptions) => void;
}

// ── Context ───────────────────────────────────────────────────────────────────

const DialogContext = createContext<DialogContextValue | null>(null);

export function useDialog(): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error('useDialog must be used inside <DialogProvider>');
  return ctx;
}

// ── Provider ──────────────────────────────────────────────────────────────────

const INITIAL_STATE: DialogState = {
  visible: false,
  mode: 'alert',
  title: '',
  message: undefined,
  variant: 'default',
  confirmLabel: 'OK',
  cancelLabel: 'Cancel',
};

export function DialogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DialogState>(INITIAL_STATE);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;

  const show = useCallback((next: Omit<DialogState, 'visible'>) => {
    setState({ ...next, visible: true });
    fadeAnim.setValue(0);
    scaleAnim.setValue(0.92);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 280, friction: 22, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  const hide = useCallback(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 140, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 0.92, duration: 140, useNativeDriver: true }),
    ]).start(() => setState(s => ({ ...s, visible: false })));
  }, [fadeAnim, scaleAnim]);

  const alert = useCallback((title: string, message?: string, options?: AlertOptions) => {
    show({
      mode: 'alert',
      title,
      message,
      variant: options?.variant ?? 'default',
      confirmLabel: 'OK',
      cancelLabel: 'Cancel',
      onDismiss: options?.onDismiss,
    });
  }, [show]);

  const confirm = useCallback((options: ConfirmOptions) => {
    show({
      mode: 'confirm',
      title: options.title,
      message: options.message,
      variant: options.variant ?? 'default',
      confirmLabel: options.confirmLabel ?? 'Confirm',
      cancelLabel: options.cancelLabel ?? 'Cancel',
      onConfirm: options.onConfirm,
      onCancel: options.onCancel,
    });
  }, [show]);

  return (
    <DialogContext.Provider value={{ alert, confirm }}>
      {children}
      <DialogModal
        state={state}
        fadeAnim={fadeAnim}
        scaleAnim={scaleAnim}
        onHide={hide}
      />
    </DialogContext.Provider>
  );
}

// ── Dialog Modal UI ───────────────────────────────────────────────────────────

const VARIANT_ICON: Record<string, { name: keyof typeof Ionicons.glyphMap; color: string }> = {
  success: { name: 'checkmark-circle', color: '#16A34A' },
  error:   { name: 'close-circle',     color: '#DC2626' },
  warning: { name: 'warning',          color: '#D97706' },
};

function DialogModal({
  state,
  fadeAnim,
  scaleAnim,
  onHide,
}: {
  state: DialogState;
  fadeAnim: Animated.Value;
  scaleAnim: Animated.Value;
  onHide: () => void;
}) {
  const colors = useColors();

  async function handleConfirm() {
    onHide();
    // Small delay so the modal closes before the action runs (avoids UI jank)
    await new Promise(r => setTimeout(r, 160));
    await state.onConfirm?.();
  }

  function handleCancel() {
    onHide();
    state.onCancel?.();
  }

  function handleDismiss() {
    onHide();
    state.onDismiss?.();
  }

  const icon = VARIANT_ICON[state.variant];
  const isDestructive = state.variant === 'destructive';

  return (
    <Modal
      visible={state.visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={state.mode === 'alert' ? handleDismiss : handleCancel}
    >
      {/* Backdrop */}
      <Pressable style={styles.backdrop} onPress={state.mode === 'alert' ? handleDismiss : undefined}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdropInner, { opacity: fadeAnim }]} />
      </Pressable>

      {/* Card */}
      <View style={styles.centerer} pointerEvents="box-none">
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              shadowColor: '#000',
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Icon (for non-default alert variants) */}
          {state.mode === 'alert' && icon && (
            <View style={[styles.iconWrap, { backgroundColor: icon.color + '18' }]}>
              <Ionicons name={icon.name} size={28} color={icon.color} />
            </View>
          )}

          {/* Destructive confirm icon */}
          {state.mode === 'confirm' && isDestructive && (
            <View style={[styles.iconWrap, { backgroundColor: '#DC262618' }]}>
              <Ionicons name="alert-circle" size={28} color="#DC2626" />
            </View>
          )}

          {/* Text */}
          <Text style={[styles.title, { color: colors.foreground }]}>{state.title}</Text>
          {state.message ? (
            <Text style={[styles.message, { color: colors.mutedForeground }]}>{state.message}</Text>
          ) : null}

          {/* Buttons */}
          {state.mode === 'alert' ? (
            <TouchableOpacity
              style={[styles.btn, styles.btnFull, { backgroundColor: colors.primary }]}
              onPress={handleDismiss}
              activeOpacity={0.85}
            >
              <Text style={[styles.btnText, { color: '#fff' }]}>{state.confirmLabel}</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.btnRow}>
              <TouchableOpacity
                style={[styles.btn, styles.btnHalf, { backgroundColor: colors.secondary, borderColor: colors.border, borderWidth: 1 }]}
                onPress={handleCancel}
                activeOpacity={0.8}
              >
                <Text style={[styles.btnText, { color: colors.foreground }]}>{state.cancelLabel}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.btn,
                  styles.btnHalf,
                  { backgroundColor: isDestructive ? '#DC2626' : colors.primary },
                ]}
                onPress={handleConfirm}
                activeOpacity={0.85}
              >
                <Text style={[styles.btnText, { color: '#fff' }]}>{state.confirmLabel}</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  backdropInner: {
    backgroundColor: 'rgba(0,0,0,0.48)',
  },
  centerer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 20,
    padding: 24,
    gap: 12,
    // iOS shadow
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    // Android elevation
    elevation: 12,
  },
  iconWrap: {
    alignSelf: 'center',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  message: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  btn: {
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  btnFull: {
    marginTop: 4,
  },
  btnHalf: {
    flex: 1,
  },
  btnText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
});
