import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Clock, Globe, Search, Trash2, X } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { useHistoryStore } from '../store/useHistoryStore';
import { ThemePalette } from '../types';
import { getDisplayHost } from '../utils/urlHelper';

interface HistoryScreenProps {
  visible: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onClose: () => void;
  onSelectUrl: (url: string) => void;
}

function formatVisitTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hours = String(date.getHours()).padStart(2, '0');
  const mins = String(date.getMinutes()).padStart(2, '0');
  const day = date.getDate();
  const month = date.getMonth() + 1;
  return `${day}/${month} ${hours}:${mins}`;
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

  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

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
        <View
          style={[
            styles.header,
            { backgroundColor: theme.surface, borderBottomColor: theme.border },
          ]}
        >
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            {t.history}
          </Text>
          <View style={styles.headerActions}>
            {items.length > 0 ? (
              <Pressable onPress={handleClearAll} style={styles.clearBtn}>
                <Text style={[styles.clearBtnText, { color: theme.danger }]}>
                  {t.clearAllHistory}
                </Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel={t.close}
            >
              <X size={22} color={theme.textSecondary} />
            </Pressable>
          </View>
        </View>

        <View style={styles.searchWrapper}>
          <View
            style={[
              styles.searchBar,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Search size={17} color={theme.textSecondary} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={t.searchHistory}
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="none"
              autoCorrect={false}
              style={[styles.searchInput, { color: theme.text }]}
            />
            {searchQuery.length > 0 ? (
              <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                <X size={16} color={theme.textSecondary} />
              </Pressable>
            ) : null}
          </View>
        </View>

        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Clock size={36} color={theme.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                {t.emptyHistory}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                onSelectUrl(item.url);
                onClose();
              }}
              style={[
                styles.row,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View
                style={[
                  styles.faviconBox,
                  { backgroundColor: theme.surfaceSecondary },
                ]}
              >
                {item.faviconUrl ? (
                  <Image
                    source={{ uri: item.faviconUrl }}
                    style={styles.favicon}
                  />
                ) : (
                  <Globe size={17} color={theme.textSecondary} />
                )}
              </View>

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
                  {getDisplayHost(item.url)} · {formatVisitTime(item.visitedAt)}
                </Text>
              </View>

              <Pressable
                onPress={() => removeHistoryItem(item.id)}
                style={styles.deleteBtn}
                accessibilityLabel={t.delete}
              >
                <Trash2 size={16} color={theme.textSecondary} />
              </Pressable>
            </Pressable>
          )}
        />
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  clearBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  closeBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrapper: {
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  listContent: {
    padding: 14,
    gap: 10,
    flexGrow: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  faviconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favicon: {
    width: 20,
    height: 20,
    borderRadius: 4,
  },
  meta: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  subtext: {
    fontSize: 12,
  },
  deleteBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '500',
  },
});
