import React, { ReactNode, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Check, ChevronDown, ChevronUp } from 'lucide-react-native';
import { ThemePalette } from '../types';

/** Shared building blocks, so every screen uses the same rows and buttons. */

export type IconComponent = React.ComponentType<{
  size?: number;
  color?: string;
}>;

/** Smallest touch target used in the app. */
export const TOUCH = 44;

interface IconButtonProps {
  icon: IconComponent;
  label: string;
  theme: ThemePalette;
  color?: string;
  size?: number;
  disabled?: boolean;
  onPress: () => void;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon: Icon,
  label,
  theme,
  color,
  size = 21,
  disabled = false,
  onPress,
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{ disabled }}
    style={({ pressed }) => [
      styles.iconButton,
      {
        // Near-transparent instead of transparent: Android drops the rounded
        // corners when a background is added to a view that had none.
        backgroundColor: pressed ? theme.surfaceSecondary : `${theme.surfaceSecondary}01`,
      },
      disabled && styles.disabled,
    ]}
  >
    <Icon size={size} color={color ?? theme.text} />
  </Pressable>
);

interface ScreenHeaderProps {
  title: string;
  closeLabel: string;
  theme: ThemePalette;
  onClose: () => void;
  children?: ReactNode;
}

/** Back arrow, title, then the actions of the screen. */
export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  closeLabel,
  theme,
  onClose,
  children,
}) => (
  <View style={[styles.header, { backgroundColor: theme.surface }]}>
    <IconButton
      icon={ArrowLeft}
      label={closeLabel}
      theme={theme}
      size={23}
      onPress={onClose}
    />
    <Text
      numberOfLines={1}
      accessibilityRole="header"
      style={[styles.headerTitle, { color: theme.text }]}
    >
      {title}
    </Text>
    {children}
  </View>
);

interface ButtonProps {
  label: string;
  theme: ThemePalette;
  kind?: 'primary' | 'secondary' | 'danger';
  icon?: IconComponent;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  onPress: () => void;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  theme,
  kind = 'secondary',
  icon: Icon,
  disabled = false,
  style,
  onPress,
}) => {
  const background =
    kind === 'primary'
      ? theme.accent
      : kind === 'danger'
        ? theme.dangerSoft
        : theme.surfaceSecondary;
  const color =
    kind === 'primary'
      ? theme.onAccent
      : kind === 'danger'
        ? theme.danger
        : theme.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: background },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {Icon ? <Icon size={18} color={color} /> : null}
      <Text numberOfLines={1} style={[styles.buttonText, { color }]}>
        {label}
      </Text>
    </Pressable>
  );
};

interface RowProps {
  icon: IconComponent;
  title: string;
  description?: string;
  theme: ThemePalette;
  active?: boolean;
  right?: ReactNode;
  onPress?: () => void;
}

/** Icon, title and optional second line. */
export const Row: React.FC<RowProps> = ({
  icon: Icon,
  title,
  description,
  theme,
  active = false,
  right,
  onPress,
}) => (
  <Pressable
    onPress={onPress}
    disabled={!onPress}
    accessibilityRole={onPress ? 'button' : undefined}
    accessibilityLabel={onPress ? title : undefined}
    style={({ pressed }) => [
      styles.row,
      pressed && { backgroundColor: theme.surfaceSecondary },
    ]}
  >
    <Icon size={22} color={active ? theme.accent : theme.textSecondary} />
    <View style={styles.rowText}>
      <Text style={[styles.rowTitle, { color: theme.text }]}>{title}</Text>
      {description ? (
        <Text style={[styles.rowDesc, { color: theme.textSecondary }]}>
          {description}
        </Text>
      ) : null}
    </View>
    {right}
  </Pressable>
);

interface SwitchRowProps {
  icon: IconComponent;
  title: string;
  description?: string;
  theme: ThemePalette;
  value: boolean;
  onChange: (value: boolean) => void;
}

export const SwitchRow: React.FC<SwitchRowProps> = ({
  icon,
  title,
  description,
  theme,
  value,
  onChange,
}) => (
  <Row
    icon={icon}
    title={title}
    description={description}
    theme={theme}
    right={
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={title}
        trackColor={{ false: theme.textSecondary, true: theme.accent }}
        thumbColor={value ? theme.onAccent : '#FFFFFF'}
        ios_backgroundColor={theme.textSecondary}
      />
    }
  />
);

interface ChoiceRowProps<T extends string> {
  icon: IconComponent;
  title: string;
  theme: ThemePalette;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (value: T) => void;
}

/** Shows the current value; opens the choices in place. */
export function ChoiceRow<T extends string>({
  icon,
  title,
  theme,
  value,
  options,
  onChange,
}: ChoiceRowProps<T>): React.ReactElement {
  const [open, setOpen] = useState(false);
  const current = options.find((option) => option.value === value);
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <View>
      <Row
        icon={icon}
        title={title}
        theme={theme}
        onPress={() => setOpen((prev) => !prev)}
        right={
          <View style={styles.choiceValue}>
            <Text style={[styles.choiceText, { color: theme.textSecondary }]}>
              {current?.label ?? ''}
            </Text>
            <Chevron size={18} color={theme.textSecondary} />
          </View>
        }
      />
      {open
        ? options.map((option) => {
            const selected = option.value === value;
            return (
              <Pressable
                key={option.value}
                onPress={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={option.label}
                style={({ pressed }) => [
                  styles.option,
                  pressed && { backgroundColor: theme.surfaceSecondary },
                ]}
              >
                <Text
                  style={[
                    styles.rowTitle,
                    styles.optionText,
                    { color: selected ? theme.accent : theme.text },
                  ]}
                >
                  {option.label}
                </Text>
                {selected ? <Check size={20} color={theme.accent} /> : null}
              </Pressable>
            );
          })
        : null}
    </View>
  );
}

export const SectionTitle: React.FC<{ label: string; theme: ThemePalette }> = ({
  label,
  theme,
}) => (
  <Text
    accessibilityRole="header"
    style={[styles.sectionTitle, { color: theme.accent }]}
  >
    {label}
  </Text>
);

export const Divider: React.FC<{ theme: ThemePalette }> = ({ theme }) => (
  <View style={[styles.divider, { backgroundColor: theme.border }]} />
);

interface ChipProps {
  label: string;
  theme: ThemePalette;
  selected: boolean;
  icon?: IconComponent;
  onPress: () => void;
  onLongPress?: () => void;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  theme,
  selected,
  icon: Icon,
  onPress,
  onLongPress,
}) => {
  const color = selected ? theme.accent : theme.text;
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? theme.accentSoft : theme.surfaceSecondary,
        },
        pressed && styles.pressed,
      ]}
    >
      {Icon ? <Icon size={16} color={color} /> : null}
      <Text numberOfLines={1} style={[styles.chipText, { color }]}>
        {label}
      </Text>
    </Pressable>
  );
};

export const EmptyState: React.FC<{
  icon: IconComponent;
  text: string;
  theme: ThemePalette;
}> = ({ icon: Icon, text, theme }) => (
  <View style={styles.empty}>
    <Icon size={34} color={theme.textSecondary} />
    <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
      {text}
    </Text>
  </View>
);

export const Field: React.FC<TextInputProps & { theme: ThemePalette }> = ({
  theme,
  style,
  ...props
}) => (
  <TextInput
    placeholderTextColor={theme.textSecondary}
    selectionColor={theme.accent}
    accessibilityLabel={props.placeholder}
    {...props}
    style={[
      styles.field,
      { backgroundColor: theme.surfaceSecondary, color: theme.text },
      style,
    ]}
  />
);

interface DialogProps {
  visible: boolean;
  title: string;
  theme: ThemePalette;
  cancelLabel: string;
  confirmLabel: string;
  confirmDisabled?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  children: ReactNode;
}

/** Small form over the page (add / edit). */
export const Dialog: React.FC<DialogProps> = ({
  visible,
  title,
  theme,
  cancelLabel,
  confirmLabel,
  confirmDisabled = false,
  onCancel,
  onConfirm,
  children,
}) => (
  <Modal
    visible={visible}
    transparent
    animationType="fade"
    onRequestClose={onCancel}
  >
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.dialogBackdrop}
    >
      <View style={[styles.dialog, { backgroundColor: theme.surface }]}>
        <Text
          accessibilityRole="header"
          style={[styles.dialogTitle, { color: theme.text }]}
        >
          {title}
        </Text>
        {children}
        <View style={styles.dialogActions}>
          <Button
            label={cancelLabel}
            theme={theme}
            style={styles.flex}
            onPress={onCancel}
          />
          <Button
            label={confirmLabel}
            theme={theme}
            kind="primary"
            disabled={confirmDisabled}
            style={styles.flex}
            onPress={onConfirm}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  </Modal>
);

interface SheetProps {
  visible: boolean;
  theme: ThemePalette;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

/** Bottom sheet. Scrolls when the screen is short (car landscape). */
export const Sheet: React.FC<SheetProps> = ({
  visible,
  theme,
  closeLabel,
  onClose,
  children,
}) => {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.sheetRoot}>
        <Pressable
          style={[StyleSheet.absoluteFill, styles.scrim]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
        />
        <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
          <View style={[styles.handle, { backgroundColor: theme.border }]} />
          <ScrollView
            bounces={false}
            contentContainerStyle={{
              paddingBottom: Math.max(insets.bottom, 12) + 4,
            }}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
  iconButton: {
    width: TOUCH,
    height: TOUCH,
    borderRadius: TOUCH / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 4,
  },
  headerTitle: {
    flex: 1,
    fontSize: 21,
    lineHeight: 32,
    fontWeight: '600',
  },
  button: {
    minHeight: 48,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  buttonText: {
    flexShrink: 1,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
  },
  row: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  rowText: { flex: 1, minWidth: 0 },
  rowTitle: { fontSize: 16, lineHeight: 24 },
  rowDesc: { fontSize: 14, lineHeight: 21 },
  choiceValue: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  choiceText: { fontSize: 15, lineHeight: 23 },
  option: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 58,
    paddingRight: 20,
  },
  optionText: { flex: 1 },
  sectionTitle: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '600',
    marginTop: 22,
    marginBottom: 4,
    marginHorizontal: 20,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 20,
    marginVertical: 6,
  },
  chip: {
    minHeight: 40,
    maxWidth: 220,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
  },
  chipText: {
    flexShrink: 1,
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '500',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 72,
    paddingHorizontal: 32,
    gap: 14,
  },
  emptyText: { fontSize: 16, lineHeight: 25, textAlign: 'center' },
  field: {
    minHeight: 50,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 0,
    fontSize: 16,
  },
  dialogBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 10, 14, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  dialogTitle: { fontSize: 19, lineHeight: 29, fontWeight: '600' },
  dialogActions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  sheetRoot: { flex: 1, justifyContent: 'flex-end' },
  scrim: { backgroundColor: 'rgba(5, 10, 14, 0.5)' },
  sheet: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '90%',
    alignSelf: 'center',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 8,
  },
});
