import React, { useMemo, useState } from 'react';
import {
  Alert,
  DimensionValue,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  Clock,
  Crown,
  Pause,
  Play,
  Plus,
  ShieldCheck,
  SkipForward,
  X,
} from 'lucide-react-native';
import type { MediaCommand, NowPlayingInfo } from '../core/media/nowPlaying';
import { TranslationStrings } from '../i18n/translations';
import { useBookmarksStore } from '../store/useBookmarksStore';
import { AppLanguage, SpeedDialItem, ThemePalette } from '../types';
import { partitionSpeedDialSections } from '../utils/appCategories';
import { formatRemainingQuotaWithPrefix } from '../utils/dailyQuota';
import { getDisplayHost } from '../utils/urlHelper';
import { SiteIcon } from './SiteIcon';
import LOGO from '../../assets/splash-icon.png';

interface SpeedDialProps {
  isPrivate: boolean;
  isCarLayout?: boolean;
  isCarLandscape?: boolean;
  showQuotaBanner?: boolean;
  remainingQuotaSeconds?: number;
  language?: AppLanguage;
  theme: ThemePalette;
  t: TranslationStrings;
  onNavigate: (input: string) => void;
  onOpenPaywall?: () => void;
  /** Player in another tab (already filtered to the current Normal/Private mode). */
  nowPlaying?: NowPlayingInfo | null;
  onMediaCommand?: (command: MediaCommand) => void;
  onOpenNowPlaying?: () => void;
}

/**
 * Home page shortcuts arranged into 2 zones ("ทางลัด" + "วิดีโอและเพลง").
 * In Car Landscape mode, renders large rounded glass-style cards across 5-6
 * columns for effortless in-car tapping while keeping neutral monogram icons
 * for App Store / Google Play IP compliance.
 */
export const SpeedDial: React.FC<SpeedDialProps> = ({
  isPrivate,
  isCarLayout = false,
  isCarLandscape = false,
  showQuotaBanner = false,
  remainingQuotaSeconds = 3600,
  language = 'en',
  theme,
  t,
  onNavigate,
  onOpenPaywall,
  nowPlaying = null,
  onMediaCommand,
  onOpenNowPlaying,
}) => {
  const { width } = useWindowDimensions();
  const speedDial = useBookmarksStore((s) => s.speedDial);
  const addSpeedDial = useBookmarksStore((s) => s.addSpeedDial);
  const updateSpeedDial = useBookmarksStore((s) => s.updateSpeedDial);
  const removeSpeedDial = useBookmarksStore((s) => s.removeSpeedDial);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<SpeedDialItem | null>(null);
  const [titleInput, setTitleInput] = useState('');
  const [urlInput, setUrlInput] = useState('');

  const { general, media } = useMemo(
    () => partitionSpeedDialSections(speedDial),
    [speedDial]
  );

  const tileWidthPercent: DimensionValue = useMemo(() => {
    if (isCarLandscape) {
      if (width >= 1040) return '16.666%'; // 6 columns on wide car displays
      if (width >= 740) return '20%'; // 5 columns on medium landscape
      return '25%'; // 4 columns on compact landscape
    }
    if (isCarLayout) return '25%';
    return '33.333%'; // 3 easy-to-read columns on portrait phones
  }, [isCarLandscape, isCarLayout, width]);

  const openAddModal = () => {
    setEditingItem(null);
    setTitleInput('');
    setUrlInput('');
    setModalVisible(true);
  };

  const openEditModal = (item: SpeedDialItem) => {
    setEditingItem(item);
    setTitleInput(item.title);
    setUrlInput(item.url);
    setModalVisible(true);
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
      updateSpeedDial(editingItem.id, titleInput, urlInput);
    } else {
      addSpeedDial(titleInput, urlInput);
    }
    setModalVisible(false);
  };

  const renderTile = (item: SpeedDialItem) => {
    if (isCarLandscape) {
      const glassCardBg = theme.isDark
        ? 'rgba(255, 255, 255, 0.11)'
        : theme.surface;
      const glassCardBorder = theme.isDark
        ? 'rgba(255, 255, 255, 0.22)'
        : 'rgba(15, 23, 42, 0.10)';
      return (
        <View key={item.id} style={[styles.carTileSlot, { width: tileWidthPercent }]}>
          <Pressable
            onPress={() => onNavigate(item.url)}
            onLongPress={() => handleLongPress(item)}
            accessibilityRole="button"
            accessibilityLabel={item.title}
            style={({ pressed }) => [
              styles.carCard,
              {
                backgroundColor: glassCardBg,
                borderColor: glassCardBorder,
              },
              !theme.isDark && styles.softShadow,
              pressed && styles.tilePressed,
            ]}
          >
            <SiteIcon
              url={item.url}
              title={item.title}
              size={58}
              emptyIconColor={theme.accent}
            />
            <Text
              numberOfLines={1}
              style={[styles.carCardTitle, { color: theme.text }]}
            >
              {item.title}
            </Text>
          </Pressable>
        </View>
      );
    }

    return (
      <Pressable
        key={item.id}
        onPress={() => onNavigate(item.url)}
        onLongPress={() => handleLongPress(item)}
        accessibilityRole="button"
        accessibilityLabel={item.title}
        style={({ pressed }) => [
          styles.tile,
          { width: tileWidthPercent },
          pressed && styles.tilePressed,
        ]}
      >
        <View
          style={[
            styles.tileIconBox,
            isCarLayout && styles.tileIconBoxCar,
            { backgroundColor: theme.surface, borderColor: theme.border },
            !theme.isDark && styles.softShadow,
          ]}
        >
          <SiteIcon
            url={item.url}
            title={item.title}
            size={isCarLayout ? 54 : 52}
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
    );
  };

  const renderAddTile = () => {
    if (isCarLandscape) {
      return (
        <View style={[styles.carTileSlot, { width: tileWidthPercent }]}>
          <Pressable
            onPress={openAddModal}
            accessibilityRole="button"
            accessibilityLabel={t.addShortcut}
            style={({ pressed }) => [
              styles.carCard,
              styles.carCardAdd,
              {
                backgroundColor: theme.surfaceSecondary,
                borderColor: theme.border,
              },
              pressed && styles.tilePressed,
            ]}
          >
            <Plus size={32} color={theme.textSecondary} />
            <Text
              numberOfLines={1}
              style={[styles.carCardTitle, { color: theme.textSecondary }]}
            >
              {t.addShortcut}
            </Text>
          </Pressable>
        </View>
      );
    }

    return (
      <Pressable
        onPress={openAddModal}
        accessibilityRole="button"
        accessibilityLabel={t.addShortcut}
        style={({ pressed }) => [
          styles.tile,
          { width: tileWidthPercent },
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
          <Plus size={isCarLayout ? 28 : 26} color={theme.textSecondary} />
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
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[
        styles.content,
        isCarLayout && styles.contentCar,
        isCarLandscape && styles.contentCarLandscape,
      ]}
      keyboardShouldPersistTaps="handled"
    >
      {/* Keep logo header in portrait; in Car Landscape maximize card space like a car dashboard */}
      {isCarLandscape ? null : (
        <View style={styles.brandHeader}>
          <Image
            source={LOGO}
            style={styles.logoImage}
            accessibilityIgnoresInvertColors
          />
          <Text style={[styles.brandTitle, { color: theme.text }]}>
            {t.appName}
          </Text>
        </View>
      )}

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

      {nowPlaying && onMediaCommand ? (
        <View
          style={[
            styles.nowPlayingCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
            !theme.isDark && styles.softShadow,
          ]}
        >
          <Pressable
            onPress={onOpenNowPlaying}
            accessibilityRole="button"
            accessibilityLabel={`${t.nowPlayingOpenTab}: ${nowPlaying.title}`}
            style={({ pressed }) => [
              styles.nowPlayingInfo,
              pressed && { opacity: 0.7 },
            ]}
          >
            <SiteIcon
              url={nowPlaying.pageUrl}
              title={nowPlaying.title}
              size={44}
              emptyIconColor={theme.accent}
            />
            <View style={styles.nowPlayingText}>
              <Text
                numberOfLines={1}
                style={[styles.nowPlayingLabel, { color: theme.accent }]}
              >
                {nowPlaying.isPlaying ? t.nowPlayingLabel : t.nowPlayingPaused} · {getDisplayHost(nowPlaying.pageUrl)}
              </Text>
              <Text
                numberOfLines={2}
                style={[styles.nowPlayingTitle, { color: theme.text }]}
              >
                {nowPlaying.title || getDisplayHost(nowPlaying.pageUrl)}
              </Text>
            </View>
          </Pressable>
          <Pressable
            onPress={() => onMediaCommand('toggle')}
            accessibilityRole="button"
            accessibilityLabel={
              nowPlaying.isPlaying ? t.mediaPause : t.mediaPlay
            }
            hitSlop={6}
            style={({ pressed }) => [
              styles.nowPlayingButton,
              { backgroundColor: theme.accent },
              pressed && styles.tilePressed,
            ]}
          >
            {nowPlaying.isPlaying ? (
              <Pause size={22} color="#FFFFFF" fill="#FFFFFF" />
            ) : (
              <Play size={22} color="#FFFFFF" fill="#FFFFFF" />
            )}
          </Pressable>
          {nowPlaying.canNext ? (
            <Pressable
              onPress={() => onMediaCommand('next')}
              accessibilityRole="button"
              accessibilityLabel={t.mediaNext}
              hitSlop={6}
              style={({ pressed }) => [
                styles.nowPlayingButton,
                { backgroundColor: theme.accentSoft },
                pressed && styles.tilePressed,
              ]}
            >
              <SkipForward size={22} color={theme.accent} />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {isPrivate ? (
        <View
          style={[
            styles.privateCard,
            { backgroundColor: theme.surface, borderColor: theme.accent },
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

      {/* Zone 1: General Shortcuts + Add Shortcut */}
      {isCarLandscape ? null : (
        <Text
          style={[
            styles.sectionLabel,
            isCarLayout && styles.sectionLabelCar,
            { color: theme.text },
          ]}
        >
          {t.speedDialTitle}
        </Text>
      )}
      <View style={[styles.grid, isCarLandscape && styles.gridCarLandscape]}>
        {general.map(renderTile)}
        {renderAddTile()}
      </View>

      {/* Zone 2: Video & Music ("วิดีโอและเพลง") */}
      {media.length > 0 ? (
        <>
          <Text
            style={[
              styles.sectionLabel,
              styles.sectionLabelMedia,
              (isCarLayout || isCarLandscape) && styles.sectionLabelCar,
              { color: theme.text },
            ]}
          >
            {t.speedDialMediaTitle}
          </Text>
          <View style={[styles.grid, isCarLandscape && styles.gridCarLandscape]}>
            {media.map(renderTile)}
          </View>
        </>
      ) : null}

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
              <Pressable
                onPress={() => setModalVisible(false)}
                hitSlop={8}
                accessibilityLabel={t.close}
              >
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
                { backgroundColor: theme.surfaceSecondary, color: theme.text },
              ]}
            />
            <TextInput
              value={urlInput}
              onChangeText={setUrlInput}
              placeholder={t.shortcutUrl}
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              style={[
                styles.modalInput,
                { backgroundColor: theme.surfaceSecondary, color: theme.text },
              ]}
            />
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setModalVisible(false)}
                style={({ pressed }) => [
                  styles.modalBtn,
                  {
                    backgroundColor: theme.surfaceSecondary,
                    opacity: pressed ? 0.75 : 1,
                  },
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
  container: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 96, // clears the floating bottom toolbar
  },
  contentCar: {
    maxWidth: 960,
    paddingHorizontal: 28,
    paddingTop: 24,
  },
  contentCarLandscape: {
    maxWidth: 1240,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 28,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 24,
  },
  logoImage: {
    width: 44,
    height: 44,
    borderRadius: 12,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  quotaBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  quotaBannerText: {
    flex: 1,
    fontSize: 14,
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
    fontSize: 12,
    fontWeight: '800',
  },
  nowPlayingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 12,
    paddingRight: 10,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  nowPlayingInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nowPlayingText: {
    flex: 1,
  },
  nowPlayingLabel: {
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 2,
  },
  nowPlayingTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  nowPlayingButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  privateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 18,
  },
  privateCardText: {
    flex: 1,
  },
  privateTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  privateDesc: {
    fontSize: 14,
    lineHeight: 20,
  },
  sectionLabel: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
  },
  sectionLabelMedia: {
    marginTop: 14,
  },
  sectionLabelCar: {
    fontSize: 19,
    marginBottom: 12,
    marginLeft: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  gridCarLandscape: {
    marginHorizontal: -6,
  },
  carTileSlot: {
    padding: 6,
  },
  carCard: {
    width: '100%',
    aspectRatio: 1.04,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 12,
    gap: 10,
  },
  carCardAdd: {
    borderStyle: 'dashed',
  },
  carCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    width: '100%',
  },
  tile: {
    alignItems: 'center',
    paddingHorizontal: 6,
    marginBottom: 22,
  },
  tilePressed: {
    opacity: 0.72,
    transform: [{ scale: 0.96 }],
  },
  tileIconBox: {
    width: 76,
    height: 76,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  tileIconBoxCar: {
    width: 82,
    height: 82,
    borderRadius: 24,
  },
  softShadow: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  tileTitle: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    width: '100%',
  },
  tileTitleCar: {
    fontSize: 16,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 22,
    borderWidth: 1,
    padding: 22,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '700',
  },
  modalInput: {
    height: 50,
    borderRadius: 14,
    paddingHorizontal: 14,
    fontSize: 16,
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  modalBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
