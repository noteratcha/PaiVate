import React, { ComponentRef, useEffect, useRef } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ChevronDown, ChevronUp, Search, X } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';

interface FindInPageBarProps {
  visible: boolean;
  query: string;
  currentMatch: number;
  totalMatches: number;
  isCarLayout?: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onChangeQuery: (value: string) => void;
  onNext: () => void;
  onPrevious: () => void;
  onClose: () => void;
}

export const FindInPageBar: React.FC<FindInPageBarProps> = ({
  visible,
  query,
  currentMatch,
  totalMatches,
  isCarLayout = false,
  theme,
  t,
  onChangeQuery,
  onNext,
  onPrevious,
  onClose,
}) => {
  const inputRef = useRef<ComponentRef<typeof TextInput> | null>(null);

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  const hasQuery = query.trim().length > 0;
  const hasMatches = totalMatches > 0;
  const counterLabel = hasQuery ? `${currentMatch}/${totalMatches}` : '';

  return (
    <View
      style={[
        styles.container,
        isCarLayout && styles.containerCar,
        {
          backgroundColor: theme.surface,
          borderBottomColor: theme.border,
        },
      ]}
    >
      <View
        style={[
          styles.inputBox,
          isCarLayout && styles.inputBoxCar,
          {
            backgroundColor: theme.surfaceSecondary,
            borderColor: theme.border,
          },
        ]}
      >
        <Search size={isCarLayout ? 18 : 15} color={theme.textSecondary} />
        <TextInput
          ref={inputRef}
          value={query}
          onChangeText={onChangeQuery}
          onSubmitEditing={onNext}
          placeholder={t.findInPagePlaceholder}
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          style={[
            styles.input,
            isCarLayout && styles.inputCar,
            { color: theme.text },
          ]}
          accessibilityLabel={t.findInPage}
        />
        {counterLabel ? (
          <Text
            style={[
              styles.counter,
              {
                color: hasMatches ? theme.accent : theme.danger,
              },
            ]}
          >
            {counterLabel}
          </Text>
        ) : null}
      </View>

      <Pressable
        onPress={onPrevious}
        disabled={!hasMatches}
        style={({ pressed }) => [
          styles.iconBtn,
          isCarLayout && styles.iconBtnCar,
          { opacity: !hasMatches ? 0.35 : pressed ? 0.7 : 1 },
        ]}
        accessibilityRole="button"
        accessibilityLabel={t.findPrevious}
      >
        <ChevronUp size={isCarLayout ? 22 : 18} color={theme.text} />
      </Pressable>

      <Pressable
        onPress={onNext}
        disabled={!hasMatches}
        style={({ pressed }) => [
          styles.iconBtn,
          isCarLayout && styles.iconBtnCar,
          { opacity: !hasMatches ? 0.35 : pressed ? 0.7 : 1 },
        ]}
        accessibilityRole="button"
        accessibilityLabel={t.findNext}
      >
        <ChevronDown size={isCarLayout ? 22 : 18} color={theme.text} />
      </Pressable>

      <Pressable
        onPress={onClose}
        style={({ pressed }) => [
          styles.iconBtn,
          isCarLayout && styles.iconBtnCar,
          { opacity: pressed ? 0.7 : 1 },
        ]}
        accessibilityRole="button"
        accessibilityLabel={t.close}
      >
        <X size={isCarLayout ? 22 : 18} color={theme.textSecondary} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  containerCar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  inputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    gap: 7,
  },
  inputBoxCar: {
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    fontSize: 15.5,
    paddingVertical: 0,
  },
  inputCar: {
    fontSize: 16,
  },
  counter: {
    fontSize: 13.5,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnCar: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
});
