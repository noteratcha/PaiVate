import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Clock, Trash2, X } from 'lucide-react-native';
import { SiteIcon } from '../components/SiteIcon';
import {
  EmptyState,
  Field,
  IconButton,
  ScreenHeader,
  SectionTitle,
} from '../components/ui';
import { TranslationStrings } from '../i18n/translations';
import { useHistoryStore } from '../store/useHistoryStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { AppLanguage, HistoryItem, ThemePalette } from '../types';
import { getDisplayHost } from '../utils/urlHelper';

interface HistoryScreenProps {
  visible: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onClose: () => void;
  onSelectUrl: (url: string) => void;
}

interface DaySection {
  key: string;
  title: string;
  data: HistoryItem[];
}

const LOCALES: Record<AppLanguage, string> = {
  th: 'th-TH',
  en: 'en-GB',
  zh: 'zh-CN',
};

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Items arrive newest first, so equal days are always next to each other. */
function groupByDay(
  items: readonly HistoryItem[],
  language: AppLanguage,
  t: TranslationStrings
): DaySection[] {
  const now = new Date();
  const today = now.toDateString();
  const yesterday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 1
  ).toDateString();
  const sections: DaySection[] = [];
  for (const item of items) {
    const date = new Date(item.visitedAt);
    const key = date.toDateString();
    const last = sections[sections.length - 1];
    if (last?.key === key) {
      last.data.push(item);
      continue;
    }
    sections.push({
      key,
      title:
        key === today
          ? t.today
          : key === yesterday
            ? t.yesterday
            : date.toLocaleDateString(LOCALES[language], {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }),
      data: [item],
    });
  }
  return sections;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  visible,
  theme,
  t,
  onClose,
  onSelectUrl,
}) => {
  const items = useHistoryStore((s) => s.items);
  const removeHistoryItem = useHistoryStore((s) => s.removeHistoryItem);
  const clearHistory = useHistoryStore((s) => s.clearHistory);
  const language = useSettingsStore((s) => s.language);

  const [searchQuery, setSearchQuery] = useState('');

  const sections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matches = q
      ? items.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.url.toLowerCase().includes(q)
        )
      : items;
    return groupByDay(matches, language, t);
  }, [items, language, searchQuery, t]);

  const handleClearAll = () => {
    Alert.alert(t.clearHistoryConfirmTitle, t.clearHistoryConfirmMessage, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.clearAllHistory,
        style: 'destructive',
        onPress: () => clearHistory(),
      },
    ]);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.background }]}
      >
        <ScreenHeader
          title={t.history}
          closeLabel={t.close}
          theme={theme}
          onClose={onClose}
        >
          {items.length > 0 ? (
            <IconButton
              icon={Trash2}
              label={t.clearAllHistory}
              theme={theme}
              color={theme.danger}
              onPress={handleClearAll}
            />
          ) : null}
        </ScreenHeader>

        <View style={styles.search}>
          <Field
            theme={theme}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t.searchHistory}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            clearButtonMode="while-editing"
            style={styles.searchField}
          />
        </View>

        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          stickySectionHeadersEnabled={false}
          ListEmptyComponent={
            <EmptyState icon={Clock} text={t.emptyHistory} theme={theme} />
          }
          renderSectionHeader={({ section }) => (
            <SectionTitle label={section.title} theme={theme} />
          )}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                onSelectUrl(item.url);
                onClose();
              }}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              style={({ pressed }) => [
                styles.row,
                pressed && { backgroundColor: theme.surfaceSecondary },
              ]}
            >
              <SiteIcon
                url={item.url}
                title={item.title}
                size={34}
                emptyIconColor={theme.textSecondary}
              />
              <View style={styles.meta}>
                <Text
                  numberOfLines={1}
                  style={[styles.title, { color: theme.text }]}
                >
                  {item.title}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.subtext, { color: theme.textSecondary }]}
                >
                  {formatTime(item.visitedAt)} · {getDisplayHost(item.url)}
                </Text>
              </View>
              <IconButton
                icon={X}
                label={`${t.delete} ${item.title}`}
                theme={theme}
                size={18}
                color={theme.textSecondary}
                onPress={() => removeHistoryItem(item.id)}
              />
            </Pressable>
          )}
        />
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  search: { paddingHorizontal: 16, paddingTop: 4 },
  searchField: { borderRadius: 25 },
  listContent: { flexGrow: 1, paddingBottom: 24 },
  row: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingLeft: 20,
    paddingRight: 8,
    paddingVertical: 7,
  },
  meta: { flex: 1, minWidth: 0 },
  title: { fontSize: 16, lineHeight: 24 },
  subtext: { fontSize: 14, lineHeight: 21 },
});
