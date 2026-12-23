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
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Flame, Layers, Plus, Shield, X } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { PRIVATE_THEME } from '../theme/colors';
import { Tab, TabMode, ThemePalette } from '../types';
import { getDisplayHost } from '../utils/urlHelper';
import { SiteIcon } from './SiteIcon';
import { Button, EmptyState, IconButton } from './ui';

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
  theme: activeTheme,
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
  // The private list is always violet, whichever mode it was opened from.
  const theme = selectedSegment === 'private' ? PRIVATE_THEME : activeTheme;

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
    const title = item.title || (item.isPrivate ? t.privateTab : t.newTab);

    return (
      <Pressable
        onPress={() => {
          onSelectTab(item.id);
          onClose();
        }}
        accessibilityRole="button"
        accessibilityState={{ selected: isActive }}
        accessibilityLabel={title}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: theme.surfaceSecondary,
            borderColor: isActive ? theme.accent : theme.surfaceSecondary,
          },
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.cardTop}>
          <SiteIcon
            url={item.url}
            title={item.title}
            size={isCarLayout ? 44 : 38}
            isPrivate={item.isPrivate}
            privateAccentColor={theme.accent}
            privateBackgroundColor={theme.accentSoft}
            emptyIconColor={theme.textSecondary}
          />
          <IconButton
            icon={X}
            label={`${t.close} ${title}`}
            theme={theme}
            size={19}
            color={theme.textSecondary}
            onPress={() => onCloseTab(item.id)}
          />
        </View>
        <View>
          <Text
            numberOfLines={2}
            style={[styles.cardTitle, { color: theme.text }]}
          >
            {title}
          </Text>
          {host ? (
            <Text
              numberOfLines={1}
              style={[styles.cardUrl, { color: theme.textSecondary }]}
            >
              {host}
            </Text>
          ) : null}
        </View>
      </Pressable>
    );
  };

  const renderSegment = (mode: TabMode, label: string, count: number) => {
    const selected = selectedSegment === mode;
    return (
      <Pressable
        onPress={() => setSelectedSegment(mode)}
        accessibilityRole="tab"
        accessibilityState={{ selected }}
        style={[
          styles.segment,
          { backgroundColor: selected ? theme.accentSoft : theme.surfaceSecondary },
        ]}
      >
        {mode === 'private' ? (
          <Shield
            size={17}
            color={selected ? theme.accent : theme.textSecondary}
          />
        ) : null}
        <Text
          numberOfLines={1}
          style={[
            styles.segmentText,
            { color: selected ? theme.accent : theme.textSecondary },
          ]}
        >
          {label} {count}
        </Text>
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
        {visible ? <StatusBar style={theme.statusBarStyle} /> : null}
        <View style={styles.header}>
          <IconButton
            icon={ArrowLeft}
            label={t.close}
            theme={theme}
            size={23}
            onPress={onClose}
          />
          <View
            accessibilityRole="tablist"
            style={[
              styles.segments,
              { backgroundColor: theme.surfaceSecondary },
            ]}
          >
            {renderSegment('normal', t.normalTabs, normalCount)}
            {renderSegment('private', t.privateTabs, privateCount)}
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
            <EmptyState
              icon={selectedSegment === 'private' ? Shield : Layers}
              text={t.noOpenTabs}
              theme={theme}
            />
          }
        />

        <View style={styles.footer}>
          {privateCount > 0 ? (
            <Button
              label={t.quickBurn}
              icon={Flame}
              kind="danger"
              theme={theme}
              style={styles.footerButton}
              onPress={handleQuickBurnPress}
            />
          ) : null}
          <Button
            label={t.newTab}
            icon={Plus}
            kind="primary"
            theme={theme}
            style={styles.footerButton}
            onPress={() => {
              onCreateTab(selectedSegment === 'private');
              onClose();
            }}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  pressed: { opacity: 0.7 },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 8,
    paddingRight: 16,
  },
  segments: { flex: 1, flexDirection: 'row', borderRadius: 22 },
  segment: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  segmentText: {
    flexShrink: 1,
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '600',
  },
  gridContent: { flexGrow: 1, padding: 16, paddingTop: 8, gap: 12 },
  gridRow: { gap: 12 },
  card: {
    flex: 1,
    minWidth: 0,
    minHeight: 148,
    justifyContent: 'space-between',
    borderRadius: 16,
    borderWidth: 2,
    padding: 12,
    gap: 10,
  },
  // Same box as a card, so the last row keeps the column width.
  cardFiller: { flex: 1, minWidth: 0, padding: 12, borderWidth: 2, borderColor: 'transparent' },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -2,
    marginRight: -6,
  },
  cardTitle: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
  cardUrl: { fontSize: 14, lineHeight: 21 },
  footer: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  footerButton: { flex: 1 },
});
