import React, { ComponentRef, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ChevronDown, ChevronUp, Search, X } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';
import { IconButton } from './ui';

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
        {
          backgroundColor: theme.surface,
        },
      ]}
    >
      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: theme.surfaceSecondary,
          },
        ]}
      >
        <Search size={18} color={theme.textSecondary} />
        <TextInput
          ref={inputRef}
          value={query}
          onChangeText={onChangeQuery}
          onSubmitEditing={onNext}
          placeholder={t.findInPagePlaceholder}
          selectionColor={theme.accent}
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

      <IconButton
        icon={ChevronUp}
        label={t.findPrevious}
        theme={theme}
        disabled={!hasMatches}
        onPress={onPrevious}
      />
      <IconButton
        icon={ChevronDown}
        label={t.findNext}
        theme={theme}
        disabled={!hasMatches}
        onPress={onNext}
      />
      <IconButton icon={X} label={t.close} theme={theme} onPress={onClose} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingRight: 6,
    paddingBottom: 8,
  },
  inputBox: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 14,
    gap: 8,
    marginRight: 2,
  },
  input: { flex: 1, minWidth: 0, fontSize: 16, paddingVertical: 0 },
  inputCar: { fontSize: 18 },
  counter: {
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
