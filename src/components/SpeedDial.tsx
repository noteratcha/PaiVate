import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Clock, Columns2, Crown, Plus, Search, ShieldCheck, X } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { useBookmarksStore } from '../store/useBookmarksStore';
import {
  AppCategory,
  AppCategoryFilter,
  AppLanguage,
  SpeedDialItem,
  ThemePalette,
} from '../types';
import {
  ALL_APP_CATEGORIES,
  filterSpeedDialByCategory,
  inferAppCategory,
  resolveItemCategory,
} from '../utils/appCategories';
import { formatRemainingQuotaWithPrefix } from '../utils/dailyQuota';
import { CategoryPillsBar, getCategoryLabel } from './CategoryPillsBar';
import { SiteIcon } from './SiteIcon';

interface SpeedDialProps {
  isPrivate: boolean;
  isCarLayout?: boolean;
  isSplitView: boolean;
  showQuotaBanner?: boolean;
  remainingQuotaSeconds?: number;
  language?: AppLanguage;
  theme: ThemePalette;
  t: TranslationStrings;
  onNavigate: (input: string) => void;
  onToggleSplitView: () => void;
  onOpenPaywall?: () => void;
}

export const SpeedDial: React.FC<SpeedDialProps> = ({
  isPrivate,
  isCarLayout = false,
  isSplitView,
  showQuotaBanner = false,
  remainingQuotaSeconds = 3600,
  language = 'th',
  theme,
  t,
  onNavigate,
  onToggleSplitView,
  onOpenPaywall,
}) => {
  const speedDial = useBookmarksStore((s) => s.speedDial);
  const addSpeedDial = useBookmarksStore((s) => s.addSpeedDial);
  const updateSpeedDial = useBookmarksStore((s) => s.updateSpeedDial);
  const removeSpeedDial = useBookmarksStore((s) => s.removeSpeedDial);

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedCategory, setSelectedCategory] =
    useState<AppCategoryFilter>('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<SpeedDialItem | null>(null);
  const [titleInput, setTitleInput] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [categoryInput, setCategoryInput] = useState<AppCategory>('other');
  const [categoryManuallyChosen, setCategoryManuallyChosen] = useState(false);

  const filteredSpeedDial = useMemo(
    () => filterSpeedDialByCategory(speedDial, selectedCategory),
    [speedDial, selectedCategory]
  );

  const handleSearchSubmit = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    onNavigate(trimmed);
    setQuery('');
  };

  const openAddModal = () => {
    setEditingItem(null);
    setTitleInput('');
    setUrlInput('');
    if (selectedCategory !== 'all') {
      setCategoryInput(selectedCategory);
      setCategoryManuallyChosen(true);
    } else {
      setCategoryInput('other');
      setCategoryManuallyChosen(false);
    }
    setModalVisible(true);
  };

  const openEditModal = (item: SpeedDialItem) => {
    setEditingItem(item);
    setTitleInput(item.title);
    setUrlInput(item.url);
    setCategoryInput(resolveItemCategory(item));
    setCategoryManuallyChosen(true);
    setModalVisible(true);
  };

  const handleUrlInputChange = (text: string) => {
    setUrlInput(text);
    if (!categoryManuallyChosen) {
      const normalized = /^https?:\/\//i.test(text.trim())
        ? text.trim()
        : text.trim()
          ? `https://${text.trim()}`
          : '';
      setCategoryInput(inferAppCategory(normalized));
    }
  };

  const handleLongPress = (item: SpeedDialItem) => {
    Alert.alert(item.title, item.url, [
      { text: t.edit, onPress: () => openEditModal(item) },
      {
        text: t.delete,
        style: 'destructive',
        onPress: () => removeSpeedDial(item.id),
      },
      { text: t.cancel, style: 'cancel' },
    ]);
  };

  const handleSaveShortcut = () => {
    if (!urlInput.trim()) return;
    if (editingItem) {
      updateSpeedDial(editingItem.id, titleInput, urlInput, categoryInput);
    } else {
      addSpeedDial(titleInput, urlInput, categoryInput);
    }
    setModalVisible(false);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[
        styles.content,
        isCarLayout && styles.contentCar,
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.brandHeader}>
        <View
          style={[
            styles.logoBadge,
            { backgroundColor: theme.accentSoft, borderColor: theme.accent },
          ]}
        >
          <Text style={[styles.logoLetter, { color: theme.accent }]}>PV</Text>
        </View>
        <Text style={[styles.brandTitle, { color: theme.text }]}>
          {t.appName}
        </Text>
      </View>

      <View
        style={[
          styles.searchBox,
          isCarLayout && styles.searchBoxCar,
          {
            backgroundColor: theme.surface,
            borderColor: searchFocused ? theme.accent : theme.border,
          },
          !theme.isDark && styles.softShadow,
        ]}
      >
        <Search size={isCarLayout ? 22 : 18} color={theme.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearchSubmit}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          placeholder={t.searchOrEnterUrl}
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="go"
          style={[
            styles.searchInput,
            isCarLayout && styles.searchInputCar,
            { color: theme.text },
          ]}
        />
      </View>

      {/* Flagship feature: Split Screen (PaiVate Pro) */}
      <Pressable
        onPress={onToggleSplitView}
        accessibilityRole="button"
        accessibilityLabel={isSplitView ? t.exitSplitView : t.splitView}
        style={({ pressed }) => [
          styles.featureCard,
          isCarLayout && styles.featureCardCar,
          {
            backgroundColor: theme.accentSoft,
            borderColor: theme.accent,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <View
          style={[
            styles.featureIcon,
            isCarLayout && styles.featureIconCar,
            { backgroundColor: theme.accent },
          ]}
        >
          <Columns2 size={isCarLayout ? 30 : 24} color="#FFFFFF" />
        </View>
        <View style={styles.featureText}>
          <View style={styles.featureTitleRow}>
            <Text
              style={[
                styles.featureTitle,
                isCarLayout && styles.featureTitleCar,
                { color: theme.text },
              ]}
            >
              {t.splitFeatureTitle}
            </Text>
            <View style={[styles.proBadge, { backgroundColor: theme.accent }]}>
              <Text style={styles.proBadgeText}>{t.proBadge}</Text>
            </View>
          </View>
          <Text
            style={[
              styles.featureDesc,
              isCarLayout && styles.featureDescCar,
              { color: theme.textSecondary },
            ]}
          >
            {isSplitView ? t.splitFeatureActive : t.splitFeatureDesc}
          </Text>
        </View>
        {isSplitView ? null : (
          <View
            style={[
              styles.featureButton,
              isCarLayout && styles.featureButtonCar,
              { backgroundColor: theme.accent },
            ]}
          >
            <Text
              style={[
                styles.featureButtonText,
                isCarLayout && styles.featureButtonTextCar,
              ]}
            >
              {t.splitFeatureStart}
            </Text>
          </View>
        )}
      </Pressable>

      {showQuotaBanner && onOpenPaywall ? (
        <Pressable
          onPress={onOpenPaywall}
          style={({ pressed }) => [
            styles.quotaBanner,
            {
              backgroundColor: theme.surface,
              borderColor:
                remainingQuotaSeconds <= 300 ? theme.danger : theme.border,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Clock
            size={16}
            color={remainingQuotaSeconds <= 300 ? theme.danger : theme.accent}
          />
          <Text style={[styles.quotaBannerText, { color: theme.text }]}>
            {t.dailyQuotaLabel}:{' '}
            <Text
              style={{
                fontWeight: '700',
                color:
                  remainingQuotaSeconds <= 300 ? theme.danger : theme.accent,
              }}
            >
              {formatRemainingQuotaWithPrefix(
                t.dailyQuotaRemaining,
                remainingQuotaSeconds,
                language
              )}
            </Text>
          </Text>
          <View
            style={[styles.quotaVipPill, { backgroundColor: theme.accentSoft }]}
          >
            <Crown size={12} color={theme.accent} />
            <Text style={[styles.quotaVipText, { color: theme.accent }]}>
              {t.vipBadge}
            </Text>
          </View>
        </Pressable>
      ) : null}

      {isPrivate ? (
        <View
          style={[
            styles.privateCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.accent,
            },
          ]}
        >
          <ShieldCheck size={22} color={theme.accent} />
          <View style={styles.privateCardText}>
            <Text style={[styles.privateTitle, { color: theme.text }]}>
              {t.privateModeBannerTitle}
            </Text>
            <Text style={[styles.privateDesc, { color: theme.textSecondary }]}>
              {t.privateModeBannerDesc}
            </Text>
          </View>
        </View>
      ) : null}

      <Text style={[styles.sectionLabel, isCarLayout && styles.sectionLabelCar, { color: theme.text }]}>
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

      {filteredSpeedDial.length === 0 ? (
        <Text style={[styles.emptyCategoryHint, { color: theme.textSecondary }]}>
          {t.emptyCategoryShortcuts}
        </Text>
      ) : null}

      <View style={[styles.grid, isCarLayout && styles.gridCar]}>
        {filteredSpeedDial.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => onNavigate(item.url)}
            onLongPress={() => handleLongPress(item)}
            accessibilityRole="button"
            accessibilityLabel={item.title}
            style={({ pressed }) => [
              styles.tile,
              isCarLayout && styles.tileCar,
              pressed && styles.tilePressed,
            ]}
          >
            <View
              style={[
                styles.tileIconBox,
                isCarLayout && styles.tileIconBoxCar,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
                !theme.isDark && styles.softShadow,
              ]}
            >
              <SiteIcon
                url={item.url}
                title={item.title}
                size={isCarLayout ? 54 : 42}
                emptyIconColor={theme.accent}
              />
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.tileTitle,
                isCarLayout && styles.tileTitleCar,
                { color: theme.text },
              ]}
            >
              {item.title}
            </Text>
          </Pressable>
        ))}

        <Pressable
          onPress={openAddModal}
          accessibilityRole="button"
          accessibilityLabel={t.addShortcut}
          style={({ pressed }) => [
            styles.tile,
            isCarLayout && styles.tileCar,
            pressed && styles.tilePressed,
          ]}
        >
          <View
            style={[
              styles.tileIconBox,
              isCarLayout && styles.tileIconBoxCar,
              {
                backgroundColor: theme.surfaceSecondary,
                borderColor: theme.border,
                borderStyle: 'dashed',
              },
            ]}
          >
            <Plus size={isCarLayout ? 28 : 22} color={theme.textSecondary} />
          </View>
          <Text
            numberOfLines={1}
            style={[
              styles.tileTitle,
              isCarLayout && styles.tileTitleCar,
              { color: theme.textSecondary },
            ]}
          >
            {t.addShortcut}
          </Text>
        </Pressable>
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {editingItem ? t.editShortcut : t.addShortcut}
              </Text>
              <Pressable onPress={() => setModalVisible(false)} hitSlop={8}>
                <X size={20} color={theme.textSecondary} />
              </Pressable>
            </View>

            <TextInput
              value={titleInput}
              onChangeText={setTitleInput}
              placeholder={t.shortcutTitle}
              placeholderTextColor={theme.textSecondary}
              style={[
                styles.modalInput,
                {
                  backgroundColor: theme.surfaceSecondary,
                  color: theme.text,
                },
              ]}
            />

            <TextInput
              value={urlInput}
              onChangeText={handleUrlInputChange}
              placeholder={t.shortcutUrl}
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              style={[
                styles.modalInput,
                {
                  backgroundColor: theme.surfaceSecondary,
                  color: theme.text,
                },
              ]}
            />

            <Text style={[styles.modalCategoryLabel, { color: theme.textSecondary }]}>
              {t.shortcutCategory}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.modalCategoryRow}
            >
              {ALL_APP_CATEGORIES.map((cat) => {
                const active = cat === categoryInput;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => {
                      setCategoryInput(cat);
                      setCategoryManuallyChosen(true);
                    }}
                    style={[
                      styles.modalCategoryChip,
                      {
                        backgroundColor: active
                          ? theme.accent
                          : theme.surfaceSecondary,
                        borderColor: active ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.modalCategoryChipText,
                        { color: active ? '#FFFFFF' : theme.text },
                      ]}
                    >
                      {getCategoryLabel(cat, t)}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setModalVisible(false)}
                style={({ pressed }) => [
                  styles.modalBtn,
                  { backgroundColor: theme.surfaceSecondary, opacity: pressed ? 0.75 : 1 },
                ]}
              >
                <Text style={[styles.modalBtnText, { color: theme.text }]}>
                  {t.cancel}
                </Text>
              </Pressable>
              <Pressable
                onPress={handleSaveShortcut}
                disabled={!urlInput.trim()}
                style={({ pressed }) => [
                  styles.modalBtn,
                  {
                    backgroundColor: theme.accent,
                    opacity: !urlInput.trim() ? 0.45 : pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text style={[styles.modalBtnText, { color: '#FFFFFF' }]}>
                  {t.save}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    marginBottom: 24,
  },
  featureCardCar: {
    padding: 18,
    gap: 18,
    borderRadius: 22,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureIconCar: {
    width: 60,
    height: 60,
    borderRadius: 18,
  },
  featureText: {
    flex: 1,
    gap: 4,
  },
  featureTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  featureTitleCar: {
    fontSize: 21,
  },
  proBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  proBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  featureDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  featureDescCar: {
    fontSize: 16,
    lineHeight: 22,
  },
  featureButton: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  featureButtonCar: {
    paddingHorizontal: 20,
    paddingVertical: 13,
  },
  featureButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  featureButtonTextCar: {
    fontSize: 17,
  },
  container: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 40,
  },
  contentCar: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    paddingHorizontal: 32,
    paddingTop: 24,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 20,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  softShadow: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  privateCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 20,
  },
  privateCardText: {
    flex: 1,
  },
  privateTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 3,
  },
  privateDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 16,
  },
  searchBoxCar: {
    height: 56,
    borderRadius: 16,
    paddingHorizontal: 18,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  searchInputCar: {
    fontSize: 18,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  sectionLabelCar: {
    fontSize: 19,
  },
  emptyCategoryHint: {
    fontSize: 13,
    marginBottom: 12,
  },
  // Exact 4-column grid: each tile is 25% wide with inner padding, so
  // columns line up on every screen width (no percentage + gap drift).
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  gridCar: {
    marginHorizontal: -6,
  },
  tile: {
    width: '25%',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tileCar: {
    width: 120,
    paddingHorizontal: 6,
    paddingVertical: 8,
  },
  tilePressed: {
    opacity: 0.6,
    transform: [{ scale: 0.95 }],
  },
  tileIconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
  },
  tileIconBoxCar: {
    width: 74,
    height: 74,
    borderRadius: 20,
    marginBottom: 8,
  },
  tileTitle: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    maxWidth: '100%',
  },
  tileTitleCar: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  modalInput: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  modalCategoryLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  modalCategoryRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  modalCategoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  modalCategoryChipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  modalBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  quotaBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  quotaBannerText: {
    flex: 1,
    fontSize: 13,
  },
  quotaVipPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  quotaVipText: {
    fontSize: 11,
    fontWeight: '800',
  },
});
