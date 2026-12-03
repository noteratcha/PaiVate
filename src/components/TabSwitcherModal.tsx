import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Flame, Plus, Shield, X } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { Tab, TabMode, ThemePalette } from '../types';
import { getDisplayHost } from '../utils/urlHelper';
import { SiteIcon } from './SiteIcon';

interface TabSwitcherModalProps {
  visible: boolean;
  tabs: Tab[];
  activeTabId: string;
  activeMode: TabMode;
  isCarLayout?: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onClose: () => void;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onCreateTab: (isPrivate: boolean) => void;
  onQuickBurn: () => void;
}

export const TabSwitcherModal: React.FC<TabSwitcherModalProps> = ({
  visible,
  tabs,
  activeTabId,
  activeMode,
  isCarLayout = false,
  theme,
  t,
  onClose,
  onSelectTab,
  onCloseTab,
  onCreateTab,
  onQuickBurn,
}) => {
  const [selectedSegment, setSelectedSegment] = useState<TabMode>(activeMode);
  // Sync the segment while rendering the opening frame (not in Modal.onShow,
  // which fires after the slide-in animation and flashes the old segment).
  const [prevVisible, setPrevVisible] = useState(visible);
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (visible) setSelectedSegment(activeMode);
  }
  const numColumns = isCarLayout ? 3 : 2;

  const normalCount = useMemo(
    () => tabs.filter((tab) => !tab.isPrivate).length,
    [tabs]
  );
  const privateCount = useMemo(
    () => tabs.filter((tab) => tab.isPrivate).length,
    [tabs]
  );

  const visibleTabs = useMemo(
    () =>
      tabs.filter((tab) =>
        selectedSegment === 'private' ? tab.isPrivate : !tab.isPrivate
      ),
    [tabs, selectedSegment]
  );

  // Pad the last row with invisible fillers so a lone card keeps the same
  // width as the cards above it instead of stretching across the row.
  const gridData = useMemo<Array<Tab | null>>(() => {
    const remainder = visibleTabs.length % numColumns;
    if (remainder === 0) return visibleTabs;
    const fillers: null[] = new Array<null>(numColumns - remainder).fill(null);
    return [...visibleTabs, ...fillers];
  }, [visibleTabs, numColumns]);

  const handleQuickBurnPress = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(t.quickBurnConfirmTitle, t.quickBurnConfirmMessage, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.quickBurn,
        style: 'destructive',
        onPress: () => {
          void Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Success
          );
          onQuickBurn();
          setSelectedSegment('normal');
          onClose();
        },
      },
    ]);
  };

  const renderCard = ({ item }: { item: Tab | null }) => {
    if (!item) {
      return <View style={styles.cardFiller} pointerEvents="none" />;
    }
    const isActive = item.id === activeTabId;
    const host = item.url ? getDisplayHost(item.url) : '';

    return (
      <Pressable
        onPress={() => {
          onSelectTab(item.id);
          onClose();
        }}
        accessibilityRole="button"
        accessibilityState={{ selected: isActive }}
        accessibilityLabel={item.title || host || t.newTab}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: theme.surface,
            borderColor: isActive ? theme.accent : theme.border,
            borderWidth: isActive ? 2 : StyleSheet.hairlineWidth,
            opacity: pressed ? 0.8 : 1,
            transform: [{ scale: pressed ? 0.98 : 1 }],
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <SiteIcon
              url={item.url}
              title={item.title}
              size={18}
              isPrivate={item.isPrivate}
              privateAccentColor={theme.accent}
              privateBackgroundColor={theme.accentSoft}
              emptyIconColor={theme.textSecondary}
            />
            <Text
              numberOfLines={1}
              style={[styles.cardTitle, { color: theme.text }]}
            >
              {item.title || (item.isPrivate ? t.privateTab : t.newTab)}
            </Text>
          </View>

          <Pressable
            onPress={() => onCloseTab(item.id)}
            hitSlop={10}
            style={[
              styles.closeTabBtn,
              { backgroundColor: theme.surfaceSecondary },
            ]}
            accessibilityLabel={t.close}
          >
            <X size={15} color={theme.textSecondary} />
          </Pressable>
        </View>

        <View
          style={[styles.cardPreview, { backgroundColor: theme.surfaceSecondary }]}
        >
          <SiteIcon
            url={item.url}
            title={item.title}
            size={isCarLayout ? 44 : 36}
            isPrivate={item.isPrivate}
            privateAccentColor={theme.accent}
            privateBackgroundColor={theme.accentSoft}
            emptyIconColor={theme.textSecondary}
          />
        </View>

        <View style={styles.cardBody}>
          {item.isPrivate ? (
            <View
              style={[
                styles.privateBadge,
                { backgroundColor: theme.accentSoft },
              ]}
            >
              <Shield size={12} color={theme.accent} />
              <Text style={[styles.privateBadgeText, { color: theme.accent }]}>
                {t.privateTabs}
              </Text>
            </View>
          ) : null}

          <Text
            numberOfLines={1}
            style={[styles.cardUrl, { color: theme.textSecondary }]}
          >
            {host || t.speedDialTitle}
          </Text>
        </View>
      </Pressable>
    );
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
            { borderBottomColor: theme.border, backgroundColor: theme.surface },
          ]}
        >
          <View
            style={[
              styles.segmentedControl,
              { backgroundColor: theme.surfaceSecondary },
            ]}
          >
            <Pressable
              onPress={() => setSelectedSegment('normal')}
              style={[
                styles.segmentButton,
                selectedSegment === 'normal' && {
                  backgroundColor: theme.surface,
                },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  {
                    color:
                      selectedSegment === 'normal'
                        ? theme.text
                        : theme.textSecondary,
                  },
                ]}
              >
                {t.normalTabs} ({normalCount})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setSelectedSegment('private')}
              style={[
                styles.segmentButton,
                selectedSegment === 'private' && {
                  backgroundColor: '#312E81',
                },
              ]}
            >
              <Shield
                size={14}
                color={
                  selectedSegment === 'private'
                    ? '#C4B5FD'
                    : theme.textSecondary
                }
              />
              <Text
                style={[
                  styles.segmentText,
                  {
                    color:
                      selectedSegment === 'private'
                        ? '#F8FAFC'
                        : theme.textSecondary,
                  },
                ]}
              >
                {t.privateTabs} ({privateCount})
              </Text>
            </Pressable>
          </View>
        </View>

        <FlatList
          key={`tabs-grid-${numColumns}`}
          data={gridData}
          keyExtractor={(item, index) => (item ? item.id : `filler-${index}`)}
          numColumns={numColumns}
          renderItem={renderCard}
          contentContainerStyle={styles.gridContent}
          columnWrapperStyle={styles.gridRow}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Shield size={36} color={theme.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                {t.noOpenTabs}
              </Text>
            </View>
          }
        />

        <View
          style={[
            styles.footer,
            { backgroundColor: theme.surface, borderTopColor: theme.border },
          ]}
        >
          <Pressable
            onPress={handleQuickBurnPress}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.burnButton,
              { backgroundColor: theme.dangerSoft, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Flame size={16} color={theme.danger} />
            <Text style={[styles.burnText, { color: theme.danger }]}>
              {t.quickBurn}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              onCreateTab(selectedSegment === 'private');
              onClose();
            }}
            style={({ pressed }) => [
              styles.newTabButton,
              {
                backgroundColor:
                  selectedSegment === 'private' ? '#8B5CF6' : theme.accent,
                transform: [{ scale: pressed ? 0.92 : 1 }],
              },
            ]}
            accessibilityLabel={t.newTab}
          >
            <Plus size={22} color="#FFFFFF" />
          </Pressable>

          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [styles.doneButton, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Text style={[styles.doneText, { color: theme.accent }]}>
              {t.done}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 3,
    gap: 4,
  },
  segmentButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 36,
    borderRadius: 10,
  },
  segmentText: {
    fontSize: 15.5,
    fontWeight: '600',
  },
  gridContent: {
    padding: 14,
    gap: 12,
    flexGrow: 1,
  },
  gridRow: {
    gap: 12,
  },
  card: {
    flex: 1,
    minHeight: 168,
    borderRadius: 18,
    padding: 10,
    gap: 10,
  },
  cardFiller: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  cardTitleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '600',
  },
  closeTabBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardPreview: {
    flex: 1,
    minHeight: 72,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    gap: 6,
  },
  privateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  privateBadgeText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  cardUrl: {
    fontSize: 13.5,
    lineHeight: 16,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  burnButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 12,
  },
  burnText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  newTabButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneButton: {
    minWidth: 64,
    height: 40,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  doneText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
