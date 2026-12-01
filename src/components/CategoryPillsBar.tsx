import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Clapperboard,
  Compass,
  Folder,
  Globe,
  LayoutGrid,
  Music,
} from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import {
  AppCategory,
  AppCategoryFilter,
  SpeedDialItem,
  ThemePalette,
} from '../types';
import {
  CORE_APP_CATEGORIES,
  resolveItemCategory,
} from '../utils/appCategories';

interface CategoryPillsBarProps {
  items: readonly SpeedDialItem[];
  selected: AppCategoryFilter;
  isCarLayout?: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onSelect: (category: AppCategoryFilter) => void;
}

export function getCategoryLabel(
  category: AppCategoryFilter,
  t: TranslationStrings
): string {
  switch (category) {
    case 'all':
      return t.categoryAll;
    case 'maps':
      return t.categoryMaps;
    case 'video':
      return t.categoryVideo;
    case 'streaming':
      return t.categoryStreaming;
    case 'social':
      return t.categorySocial;
    case 'other':
      return t.categoryOther;
  }
}

function renderCategoryIcon(
  category: AppCategoryFilter,
  size: number,
  color: string
): React.ReactElement {
  switch (category) {
    case 'all':
      return <LayoutGrid size={size} color={color} />;
    case 'maps':
      return <Compass size={size} color={color} />;
    case 'video':
      return <Music size={size} color={color} />;
    case 'streaming':
      return <Clapperboard size={size} color={color} />;
    case 'social':
      return <Globe size={size} color={color} />;
    case 'other':
      return <Folder size={size} color={color} />;
  }
}

export const CategoryPillsBar: React.FC<CategoryPillsBarProps> = ({
  items,
  selected,
  isCarLayout = false,
  theme,
  t,
  onSelect,
}) => {
  const counts = useMemo(() => {
    const map: Record<AppCategory, number> = {
      maps: 0,
      video: 0,
      streaming: 0,
      social: 0,
      other: 0,
    };
    for (const item of items) {
      map[resolveItemCategory(item)] += 1;
    }
    return map;
  }, [items]);

  const filters = useMemo<AppCategoryFilter[]>(() => {
    const base: AppCategoryFilter[] = ['all', ...CORE_APP_CATEGORIES];
    if (counts.other > 0 || selected === 'other') {
      base.push('other');
    }
    return base;
  }, [counts.other, selected]);

  const iconSize = isCarLayout ? 17 : 14;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        styles.row,
        isCarLayout && styles.rowCar,
      ]}
      style={styles.scroll}
    >
      {filters.map((filter) => {
        const active = filter === selected;
        const count = filter === 'all' ? items.length : counts[filter];
        const fgColor = active ? '#FFFFFF' : theme.text;
        const iconColor = active ? '#FFFFFF' : theme.accent;

        return (
          <Pressable
            key={filter}
            onPress={() => onSelect(filter)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [
              styles.pill,
              isCarLayout && styles.pillCar,
              {
                backgroundColor: active ? theme.accent : theme.surface,
                borderColor: active ? theme.accent : theme.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            {renderCategoryIcon(filter, iconSize, iconColor)}
            <Text
              style={[
                styles.label,
                isCarLayout && styles.labelCar,
                { color: fgColor },
              ]}
            >
              {getCategoryLabel(filter, t)}
            </Text>
            <View
              style={[
                styles.countBadge,
                {
                  backgroundColor: active
                    ? 'rgba(255,255,255,0.22)'
                    : theme.surfaceSecondary,
                },
              ]}
            >
              <Text
                style={[
                  styles.countText,
                  isCarLayout && styles.countTextCar,
                  { color: active ? '#FFFFFF' : theme.textSecondary },
                ]}
              >
                {count}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 8,
  },
  rowCar: {
    gap: 10,
    paddingRight: 12,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillCar: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
  labelCar: {
    fontSize: 15,
  },
  countBadge: {
    minWidth: 20,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 11,
    fontWeight: '700',
  },
  countTextCar: {
    fontSize: 12,
  },
});
