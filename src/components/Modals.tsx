import { Ionicons } from '@expo/vector-icons';
import React, { ReactNode, useMemo } from 'react';
import {
  Dimensions,
  Modal,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppColors, getContrastTextColor } from '../constants/colors';
import { Fonts } from '../constants/fonts';
import { useTheme } from '../providers/ThemeProvider';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface GenericModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  showCloseButton?: boolean;
  type?: 'default' | 'success' | 'error' | 'warning' | 'info';
  icon?: keyof typeof Ionicons.glyphMap;
  animationType?: 'slide' | 'fade' | 'none';
  closable?: boolean;
}

export const GenericModal: React.FC<GenericModalProps> = ({
  visible,
  onClose,
  title,
  children,
  showCloseButton = true,
  type = 'default',
  icon,
  animationType = 'fade',
  closable = true,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const getModalConfig = () => {
    switch (type) {
      case 'success':
        return {
          accentColor: colors.status.success,
          iconName: icon ?? ('checkmark-circle-outline' as const),
        };
      case 'error':
        return {
          accentColor: colors.status.error,
          iconName: icon ?? ('alert-circle-outline' as const),
        };
      case 'warning':
        return {
          accentColor: colors.status.warning,
          iconName: icon ?? ('warning-outline' as const),
        };
      case 'info':
        return {
          accentColor: colors.primary,
          iconName: icon ?? ('information-circle-outline' as const),
        };
      default:
        return {
          accentColor: colors.primary,
          iconName: icon ?? ('shield-checkmark-outline' as const),
        };
    }
  };

  const { accentColor, iconName } = getModalConfig();

  const handleBackdropPress = () => {
    if (closable) {
      onClose();
    }
  };

  return (
    <Modal
      animationType={animationType}
      transparent={true}
      visible={visible}
      onRequestClose={closable ? onClose : undefined}
      statusBarTranslucent={true}
    >
      <StatusBar barStyle="light-content" />

      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={handleBackdropPress}
      >
        <TouchableOpacity
          style={[styles.modalContainer, { borderTopColor: accentColor }]}
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
        >
          {(title || showCloseButton) && (
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <View style={[styles.iconBox, { backgroundColor: accentColor }]}>
                  <Ionicons
                    name={iconName}
                    size={20}
                    color={getContrastTextColor(accentColor)}
                  />
                </View>
                {title ? (
                  <Text style={styles.title} numberOfLines={1}>
                    {title}
                  </Text>
                ) : null}
              </View>

              {showCloseButton && closable ? (
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={onClose}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  accessibilityLabel="Cerrar"
                >
                  <Ionicons name="close" size={18} color={colors.text.secondary} />
                </TouchableOpacity>
              ) : null}
            </View>
          )}

          <View style={styles.content}>{children}</View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

interface ConfirmModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'default' | 'danger' | 'warning';
  icon?: keyof typeof Ionicons.glyphMap;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  type = 'default',
  icon,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const confirmBg =
    type === 'danger'
      ? colors.status.error
      : type === 'warning'
      ? colors.status.warning
      : colors.primary;
  const confirmTextColor = getContrastTextColor(confirmBg);

  return (
    <GenericModal
      visible={visible}
      onClose={onClose}
      title={title}
      type={type === 'danger' ? 'error' : type === 'warning' ? 'warning' : 'default'}
      icon={icon}
      showCloseButton={false}
    >
      <Text style={styles.message}>{message}</Text>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={onClose}
          activeOpacity={0.8}
        >
          <Text style={styles.cancelButtonText}>{cancelText}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.confirmButton, { backgroundColor: confirmBg }]}
          onPress={() => {
            onConfirm();
            onClose();
          }}
          activeOpacity={0.85}
        >
          <Text style={[styles.confirmButtonText, { color: confirmTextColor }]}>
            {confirmText}
          </Text>
        </TouchableOpacity>
      </View>
    </GenericModal>
  );
};

interface InfoModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  message: string;
  buttonText?: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  icon?: keyof typeof Ionicons.glyphMap;
}

export const InfoModal: React.FC<InfoModalProps> = ({
  visible,
  onClose,
  title,
  message,
  buttonText = 'Entendido',
  type = 'info',
  icon,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const singleTextColor = getContrastTextColor(colors.primary);

  return (
    <GenericModal
      visible={visible}
      onClose={onClose}
      title={title}
      type={type}
      icon={icon}
      showCloseButton={false}
    >
      <Text style={styles.message}>{message}</Text>

      <TouchableOpacity
        style={styles.singleButton}
        onPress={onClose}
        activeOpacity={0.85}
      >
        <Text style={[styles.singleButtonText, { color: singleTextColor }]}>
          {buttonText}
        </Text>
      </TouchableOpacity>
    </GenericModal>
  );
};

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.72)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
    },
    modalContainer: {
      backgroundColor: colors.background.secondary,
      width: '100%',
      maxWidth: Math.min(400, screenWidth * 0.92),
      maxHeight: screenHeight * 0.8,
      borderTopWidth: 4,
      borderWidth: 1,
      borderColor: colors.border,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 18,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      gap: 12,
    },
    iconBox: {
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      fontFamily: Fonts.heading,
      fontSize: 20,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      color: colors.text.primary,
      flex: 1,
    },
    closeButton: {
      width: 32,
      height: 32,
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    content: {
      paddingHorizontal: 18,
      paddingVertical: 18,
    },
    message: {
      fontSize: 15,
      color: colors.text.secondary,
      lineHeight: 22,
      marginBottom: 20,
    },
    buttonContainer: {
      flexDirection: 'row',
      gap: 10,
    },
    cancelButton: {
      flex: 1,
      backgroundColor: colors.background.primary,
      paddingVertical: 13,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    cancelButtonText: {
      fontFamily: Fonts.heading,
      fontSize: 15,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      color: colors.text.primary,
    },
    confirmButton: {
      flex: 1,
      paddingVertical: 13,
      alignItems: 'center',
      justifyContent: 'center',
    },
    confirmButtonText: {
      fontFamily: Fonts.heading,
      fontSize: 15,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    singleButton: {
      backgroundColor: colors.primary,
      paddingVertical: 13,
      alignItems: 'center',
      justifyContent: 'center',
    },
    singleButtonText: {
      fontFamily: Fonts.heading,
      fontSize: 15,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
  });
