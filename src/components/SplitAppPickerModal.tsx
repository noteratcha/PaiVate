import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  ArrowLeftRight,
  ArrowRight,
  Bookmark as BookmarkIcon,
  Check,
  Search,
  X,
} from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { useBookmarksStore } from '../store/useBookmarksStore';
import { AppCategoryFilter, SpeedDialItem, ThemePalette } from '../types';
import { filterSpeedDialByCategory } from '../utils/appCategories';
import { GAC_SPLIT_SHORTCUT_URL } from '../utils/gacSplitHelper';
import { isGoogleMapsUrl } from '../utils/mapsHelper';
import { getDisplayHost } from '../utils/urlHelper';
import { CategoryPillsBar } from './CategoryPillsBar';
import { SiteIcon } from './SiteIcon';

export type SplitTargetPane = 1 | 2;

interface SplitAppPickerModalProps {
  visible: boolean;
  initialPane: SplitTargetPane;
  pane1Url: string;
  pane2Url: string;
  isCarLayout?: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onClose: () => void;
  onSelectPaneUrl: (pane: SplitTargetPane, rawInput: string) => void;
  onSwapSides: () => void;
  onLaunchGacSplit?: () => void;
  /** Android only: open the native Google Maps / Waze app side by side. */
  onLaunchNavSplit?: () => void;
}

function matchesItemUrl(itemUrl: string, currentUrl: string): boolean {
  if (!currentUrl) return false;
  if (isGoogleMapsUrl(itemUrl)) {
    return isGoogleMapsUrl(currentUrl);
  }
  if (isGoogleMapsUrl(currentUrl)) {
    return false;
  }
  const itemHost = getDisplayHost(itemUrl).toLowerCase();
  const currentHost = getDisplayHost(currentUrl).toLowerCase();
  return Boolean(itemHost && currentHost && itemHost === currentHost);
}

function getPaneDisplayLabel(
  url: string,
  speedDial: SpeedDialItem[],
  emptyLabel: string
): string {
  if (!url) return emptyLabel;
  const matched = speedDial.find((item) => matchesItemUrl(item.url, url));
  if (matched) return matched.title;
  return getDisplayHost(url) || emptyLabel;
}

export const SplitAppPickerModal: React.FC<SplitAppPickerModalProps> = ({
  visible,
  initialPane,
  pane1Url,
  pane2Url,
  isCarLayout = false,
  theme,
  t,
  onClose,
  onSelectPaneUrl,
  onSwapSides,
  onLaunchGacSplit,
  onLaunchNavSplit,
}) => {
  const speedDial = useBookmarksStore((s) => s.speedDial);
  const bookmarks = useBookmarksStore((s) => s.bookmarks);

  const [selectedPane, setSelectedPane] = useState<SplitTargetPane>(initialPane);
  const [selectedCategory, setSelectedCategory] =
    useState<AppCategoryFilter>('all');
  const [customInput, setCustomInput] = useState('');

  const filteredSpeedDial = useMemo(
    () => filterSpeedDialByCategory(speedDial, selectedCategory),
    [speedDial, selectedCategory]
  );

  useEffect(() => {
    if (visible) {
      setSelectedPane(initialPane);
      setSelectedCategory('all');
      setCustomInput('');
    }
  }, [visible, initialPane]);

  const activeUrl = selectedPane === 1 ? pane1Url : pane2Url;
  const pane1Label = getPaneDisplayLabel(pane1Url, speedDial, t.newTab);
  const pane2Label = getPaneDisplayLabel(pane2Url, speedDial, t.newTab);

  const handleChoose = (url: string) => {
    onSelectPaneUrl(selectedPane, url);
    onClose();
  };

  const handleSubmitCustom = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    onSelectPaneUrl(selectedPane, trimmed);
    setCustomInput('');
    onClose();
  };

  /** Banner that opens a native app in the adjacent Android Multi-Window pane. */
  const renderLaunchBanner = (
    iconUrl: string,
    iconTitle: string,
    title: string,
    desc: string,
    onPress: () => void
  ) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.gacBanner,
        isCarLayout && styles.gacBannerCar,
        {
          backgroundColor: theme.surfaceSecondary,
          borderColor: theme.accent,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <SiteIcon url={iconUrl} title={iconTitle} size={isCarLayout ? 48 : 40} />
      <View style={styles.gacBannerText}>
        <Text
          numberOfLines={1}
          style={[
            styles.gacBannerTitle,
            isCarLayout && styles.gacBannerTitleCar,
            { color: theme.text },
          ]}
        >
          {title}
        </Text>
        <Text
          numberOfLines={2}
          style={[styles.gacBannerDesc, { color: theme.textSecondary }]}
        >
          {desc}
        </Text>
      </View>
      <View style={[styles.gacBannerBtn, { backgroundColor: theme.accent }]}>
        <Text style={styles.gacBannerBtnText}>{t.gacSplitActionBtn}</Text>
      </View>
    </Pressable>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <Pressable style={styles.backdrop} onPress={onClose}>
          <Pressable
            onPress={() => undefined}
            style={[
              styles.sheet,
              isCarLayout && styles.sheetCar,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View
              style={[styles.handle, { backgroundColor: theme.border }]}
            />

            {/* Header */}
            <View style={styles.header}>
              <Text
                style={[
                  styles.title,
                  isCarLayout && styles.titleCar,
                  { color: theme.text },
                ]}
              >
                {t.splitPickerTitle}
              </Text>
              <Pressable
                onPress={onClose}
                hitSlop={10}
                accessibilityLabel={t.close}
                style={[
                  styles.closeBtn,
                  { backgroundColor: theme.surfaceSecondary },
                ]}
              >
                <X size={isCarLayout ? 22 : 18} color={theme.textSecondary} />
              </Pressable>
            </View>

            {/* Pane 1 / Pane 2 segmented selector + Swap button */}
            <View style={styles.selectorRow}>
              <View
                style={[
                  styles.segmentGroup,
                  {
                    backgroundColor: theme.surfaceSecondary,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Pressable
                  onPress={() => setSelectedPane(1)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: selectedPane === 1 }}
                  style={[
                    styles.segmentBtn,
                    isCarLayout && styles.segmentBtnCar,
                    selectedPane === 1 && {
                      backgroundColor: theme.accent,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentTitle,
                      isCarLayout && styles.segmentTitleCar,
                      { color: selectedPane === 1 ? '#FFFFFF' : theme.text },
                    ]}
                  >
                    {t.splitPane1}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.segmentSub,
                      {
                        color:
                          selectedPane === 1
                            ? 'rgba(255,255,255,0.88)'
                            : theme.textSecondary,
                      },
                    ]}
                  >
                    {pane1Label}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setSelectedPane(2)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: selectedPane === 2 }}
                  style={[
                    styles.segmentBtn,
                    isCarLayout && styles.segmentBtnCar,
                    selectedPane === 2 && {
                      backgroundColor: theme.accent,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentTitle,
                      isCarLayout && styles.segmentTitleCar,
                      { color: selectedPane === 2 ? '#FFFFFF' : theme.text },
                    ]}
                  >
                    {t.splitPane2}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.segmentSub,
                      {
                        color:
                          selectedPane === 2
                            ? 'rgba(255,255,255,0.88)'
                            : theme.textSecondary,
                      },
                    ]}
                  >
                    {pane2Label}
                  </Text>
                </Pressable>
              </View>

              <Pressable
                onPress={onSwapSides}
                accessibilityLabel={t.swapSplitSides}
                style={[
                  styles.swapBtn,
                  isCarLayout && styles.swapBtnCar,
                  {
                    backgroundColor: theme.surfaceSecondary,
                    borderColor: theme.border,
                  },
                ]}
              >
                <ArrowLeftRight
                  size={isCarLayout ? 22 : 18}
                  color={theme.text}
                />
              </Pressable>
            </View>

            {/* Custom URL / search box */}
            <View
              style={[
                styles.inputRow,
                isCarLayout && styles.inputRowCar,
                {
                  backgroundColor: theme.surfaceSecondary,
                  borderColor: theme.border,
                },
              ]}
            >
              <Search
                size={isCarLayout ? 20 : 17}
                color={theme.textSecondary}
              />
              <TextInput
                value={customInput}
                onChangeText={setCustomInput}
                onSubmitEditing={handleSubmitCustom}
                placeholder={t.splitPickerCustomPlaceholder}
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="go"
                style={[
                  styles.input,
                  isCarLayout && styles.inputCar,
                  { color: theme.text },
                ]}
              />
              {customInput.trim().length > 0 ? (
                <Pressable
                  onPress={handleSubmitCustom}
                  accessibilityLabel={t.open}
                  style={[styles.goBtn, { backgroundColor: theme.accent }]}
                >
                  <ArrowRight size={16} color="#FFFFFF" />
                </Pressable>
              ) : null}
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.scrollContent}
            >
              {onLaunchNavSplit
                ? renderLaunchBanner(
                    'https://maps.google.com',
                    'Google Maps',
                    t.navSplitBannerTitle,
                    t.navSplitBannerDesc,
                    onLaunchNavSplit
                  )
                : null}

              {onLaunchGacSplit
                ? renderLaunchBanner(
                    GAC_SPLIT_SHORTCUT_URL,
                    'GAC',
                    t.gacSplitBannerTitle,
                    t.gacSplitBannerDesc,
                    onLaunchGacSplit
                  )
                : null}

              <Text
                style={[styles.sectionLabel, { color: theme.textSecondary }]}
              >
                {t.speedDialTitle}
              </Text>

              <CategoryPillsBar
                items={speedDial}
                selected={selectedCategory}
                isCarLayout={isCarLayout}
                theme={theme}
                t={t}
                onSelect={setSelectedCategory}
              />

              <View style={[styles.grid, isCarLayout && styles.gridCar]}>
                {filteredSpeedDial.map((item) => {
                  const isActive = matchesItemUrl(item.url, activeUrl);
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => handleChoose(item.url)}
                      style={({ pressed }) => [
                        styles.tile,
                        isCarLayout && styles.tileCar,
                        { opacity: pressed ? 0.8 : 1 },
                      ]}
                    >
                      <View
                        style={[
                          styles.iconBox,
                          isCarLayout && styles.iconBoxCar,
                          {
                            backgroundColor: isActive
                              ? theme.accentSoft
                              : theme.background,
                            borderColor: isActive
                              ? theme.accent
                              : theme.border,
                            borderWidth: isActive ? 2 : 1,
                          },
                        ]}
                      >
                        <SiteIcon
                          url={item.url}
                          title={item.title}
                          size={isCarLayout ? 48 : 38}
                          emptyIconColor={theme.accent}
                        />
                        {isActive ? (
                          <View
                            style={[
                              styles.checkBadge,
                              { backgroundColor: theme.accent },
                            ]}
                          >
                            <Check size={10} color="#FFFFFF" strokeWidth={3} />
                          </View>
                        ) : null}
                      </View>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.tileTitle,
                          isCarLayout && styles.tileTitleCar,
                          {
                            color: isActive ? theme.accent : theme.text,
                            fontWeight: isActive ? '700' : '500',
                          },
                        ]}
                      >
                        {item.title}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {bookmarks.length > 0 ? (
                <View style={styles.bookmarksSection}>
                  <View style={styles.bookmarksHeader}>
                    <BookmarkIcon size={14} color={theme.textSecondary} />
                    <Text
                      style={[
                        styles.sectionLabel,
                        styles.sectionLabelInline,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {t.splitPickerBookmarks}
                    </Text>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.bookmarkChips}
                  >
                    {bookmarks.slice(0, 12).map((bm) => {
                      const isActive = matchesItemUrl(bm.url, activeUrl);
                      return (
                        <Pressable
                          key={bm.id}
                          onPress={() => handleChoose(bm.url)}
                          style={[
                            styles.bookmarkChip,
                            {
                              backgroundColor: isActive
                                ? theme.accentSoft
                                : theme.surfaceSecondary,
                              borderColor: isActive
                                ? theme.accent
                                : theme.border,
                            },
                          ]}
                        >
                          <SiteIcon
                            url={bm.url}
                            title={bm.title}
                            size={18}
                            emptyIconColor={theme.textSecondary}
                          />
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.bookmarkChipText,
                              { color: isActive ? theme.accent : theme.text },
                            ]}
                          >
                            {bm.title}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              ) : null}
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.48)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: 0,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 28,
    maxHeight: '82%',
  },
  sheetCar: {
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 26,
    paddingBottom: 32,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
  titleCar: {
    fontSize: 21,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  segmentGroup: {
    flex: 1,
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnCar: {
    paddingVertical: 11,
  },
  segmentTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  segmentTitleCar: {
    fontSize: 16,
  },
  segmentSub: {
    fontSize: 11,
    marginTop: 2,
  },
  swapBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swapBtnCar: {
    width: 56,
    height: 56,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 14,
  },
  inputRowCar: {
    height: 52,
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    fontSize: 14,
  },
  inputCar: {
    fontSize: 17,
  },
  goBtn: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: 6,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
    letterSpacing: 0.2,
  },
  sectionLabelInline: {
    marginBottom: 0,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridCar: {
    gap: 16,
  },
  tile: {
    width: '21.5%',
    alignItems: 'center',
    marginBottom: 6,
  },
  tileCar: {
    width: 96,
    marginBottom: 10,
  },
  iconBox: {
    width: 54,
    height: 54,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
    position: 'relative',
  },
  iconBoxCar: {
    width: 68,
    height: 68,
    borderRadius: 18,
  },
  favicon: {
    width: 28,
    height: 28,
    borderRadius: 6,
  },
  faviconCar: {
    width: 36,
    height: 36,
    borderRadius: 8,
  },
  checkBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTitle: {
    fontSize: 12,
    textAlign: 'center',
  },
  tileTitleCar: {
    fontSize: 14,
  },
  bookmarksSection: {
    marginTop: 14,
  },
  bookmarksHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  bookmarkChips: {
    gap: 8,
    paddingRight: 8,
  },
  bookmarkChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    maxWidth: 180,
  },
  bookmarkFavicon: {
    width: 16,
    height: 16,
    borderRadius: 4,
  },
  bookmarkChipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  gacBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 12,
    borderRadius: 15,
    borderWidth: 1.5,
    marginBottom: 14,
  },
  gacBannerCar: {
    padding: 14,
    borderRadius: 18,
  },
  gacBannerText: {
    flex: 1,
    gap: 2,
  },
  gacBannerTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  gacBannerTitleCar: {
    fontSize: 15.5,
  },
  gacBannerDesc: {
    fontSize: 11.5,
    lineHeight: 15,
  },
  gacBannerBtn: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  gacBannerBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
