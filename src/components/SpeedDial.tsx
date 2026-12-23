import React, { useMemo, useState } from 'react';
import {
  Alert,
  DimensionValue,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  Clock,
  Pause,
  Play,
  Plus,
  ShieldCheck,
  SkipForward,
} from 'lucide-react-native';
import type { MediaCommand, NowPlayingInfo } from '../core/media/nowPlaying';
import { TranslationStrings } from '../i18n/translations';
import { useBookmarksStore } from '../store/useBookmarksStore';
import { AppLanguage, SpeedDialItem, ThemePalette } from '../types';
import { partitionSpeedDialSections } from '../utils/appCategories';
import { formatRemainingQuotaWithPrefix } from '../utils/dailyQuota';
import { getDisplayHost } from '../utils/urlHelper';
import { SiteIcon } from './SiteIcon';
import { Dialog, Field, IconButton } from './ui';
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

/** Home page: brand, what is playing, and the shortcuts. */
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

  // Three per row on a phone; more on wide screens, never a stretched tile.
  const tileWidth: DimensionValue = isCarLandscape
    ? Math.min(190, Math.floor((width - 48) / 5))
    : isCarLayout
      ? '25%'
      : '33.333%';
  const isWide = isCarLayout || isCarLandscape;
  const circleSize = isWide ? 88 : 64;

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

  const renderCircle = (
    key: string,
    title: string,
    icon: React.ReactNode,
    muted: boolean,
    onPress: () => void,
    onLongPress?: () => void
  ) => (
    <Pressable
      key={key}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.tile,
        { width: tileWidth },
        pressed && styles.tilePressed,
      ]}
    >
      <View
        style={[
          styles.circle,
          {
            width: circleSize,
            height: circleSize,
            borderRadius: circleSize / 2,
            borderColor: theme.border,
            backgroundColor: 'transparent',
          },
        ]}
      >
        {icon}
      </View>
      <Text
        numberOfLines={2}
        style={[
          styles.tileTitle,
          isWide && styles.tileTitleWide,
          { color: muted ? theme.textSecondary : theme.text },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );

  const renderTile = (item: SpeedDialItem) =>
    renderCircle(
      item.id,
      item.title,
      <SiteIcon
        url={item.url}
        title={item.title}
        size={circleSize - 3}
        round
        emptyIconColor={theme.accent}
      />,
      false,
      () => onNavigate(item.url),
      () => handleLongPress(item)
    );

  const lowQuota = remainingQuotaSeconds <= 300;
  const gridStyle = [styles.grid, isCarLandscape && styles.gridCentered];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.content, isWide && styles.contentWide]}
      keyboardShouldPersistTaps="handled"
    >
      {isPrivate ? (
        <View style={styles.intro}>
          <View style={styles.brandRow}>
            <ShieldCheck size={28} color={theme.accent} />
            <Text
              accessibilityRole="header"
              style={[styles.brandTitle, { color: theme.text }]}
            >
              {t.privateModeBannerTitle}
            </Text>
          </View>
          <Text style={[styles.introText, { color: theme.textSecondary }]}>
            {t.privateModeBannerDesc}
          </Text>
        </View>
      ) : isCarLandscape ? null : (
        <View style={[styles.intro, styles.brandRow]}>
          <Image
            source={LOGO}
            style={styles.logo}
            accessibilityIgnoresInvertColors
          />
          <Text
            accessibilityRole="header"
            style={[styles.brandTitle, { color: theme.text }]}
          >
            {t.appName}
          </Text>
        </View>
      )}

      {showQuotaBanner && onOpenPaywall ? (
        <Pressable
          onPress={onOpenPaywall}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.strip,
            {
              backgroundColor: lowQuota
                ? theme.dangerSoft
                : theme.surfaceSecondary,
            },
            pressed && styles.tilePressed,
          ]}
        >
          <Clock
            size={20}
            color={lowQuota ? theme.danger : theme.textSecondary}
          />
          <Text style={[styles.stripText, { color: theme.text }]}>
            {t.dailyQuotaLabel}:{' '}
            {formatRemainingQuotaWithPrefix(
              t.dailyQuotaRemaining,
              remainingQuotaSeconds,
              language
            )}
          </Text>
          <Text style={[styles.stripAction, { color: theme.accent }]}>
            {t.vipBadge}
          </Text>
        </Pressable>
      ) : null}

      {nowPlaying && onMediaCommand ? (
        <View
          style={[styles.strip, { backgroundColor: theme.surfaceSecondary }]}
        >
          <Pressable
            onPress={onOpenNowPlaying}
            accessibilityRole="button"
            accessibilityLabel={`${t.nowPlayingOpenTab}: ${nowPlaying.title}`}
            style={({ pressed }) => [
              styles.nowPlaying,
              pressed && styles.tilePressed,
            ]}
          >
            <SiteIcon
              url={nowPlaying.pageUrl}
              title={nowPlaying.title}
              size={40}
              emptyIconColor={theme.accent}
            />
            <View style={styles.nowPlayingText}>
              <Text
                numberOfLines={1}
                style={[styles.nowPlayingTitle, { color: theme.text }]}
              >
                {nowPlaying.title || getDisplayHost(nowPlaying.pageUrl)}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.nowPlayingMeta, { color: theme.textSecondary }]}
              >
                {nowPlaying.isPlaying ? t.nowPlayingLabel : t.nowPlayingPaused}{' '}
                · {getDisplayHost(nowPlaying.pageUrl)}
              </Text>
            </View>
          </Pressable>
          <Pressable
            onPress={() => onMediaCommand('toggle')}
            accessibilityRole="button"
            accessibilityLabel={
              nowPlaying.isPlaying ? t.mediaPause : t.mediaPlay
            }
            style={({ pressed }) => [
              styles.playButton,
              { backgroundColor: theme.accent },
              pressed && styles.tilePressed,
            ]}
          >
            {nowPlaying.isPlaying ? (
              <Pause size={21} color={theme.onAccent} fill={theme.onAccent} />
            ) : (
              <Play size={21} color={theme.onAccent} fill={theme.onAccent} />
            )}
          </Pressable>
          {nowPlaying.canNext ? (
            <IconButton
              icon={SkipForward}
              label={t.mediaNext}
              theme={theme}
              onPress={() => onMediaCommand('next')}
            />
          ) : null}
        </View>
      ) : null}

      <View style={gridStyle}>
        {general.map(renderTile)}
        {renderCircle(
          'add-shortcut',
          t.addShortcut,
          <Plus size={isWide ? 32 : 25} color={theme.textSecondary} />,
          true,
          openAddModal
        )}
      </View>

      {media.length > 0 ? (
        <>
          <Text
            accessibilityRole="header"
            style={[
              styles.sectionTitle,
              isCarLandscape && styles.sectionTitleCentered,
              { color: theme.text },
            ]}
          >
            {t.speedDialMediaTitle}
          </Text>
          <View style={gridStyle}>{media.map(renderTile)}</View>
        </>
      ) : null}

      <Dialog
        visible={modalVisible}
        title={editingItem ? t.editShortcut : t.addShortcut}
        theme={theme}
        cancelLabel={t.cancel}
        confirmLabel={t.save}
        confirmDisabled={!urlInput.trim()}
        onCancel={() => setModalVisible(false)}
        onConfirm={handleSaveShortcut}
      >
        <Field
          theme={theme}
          value={titleInput}
          onChangeText={setTitleInput}
          placeholder={t.shortcutTitle}
        />
        <Field
          theme={theme}
          value={urlInput}
          onChangeText={setUrlInput}
          placeholder={t.shortcutUrl}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
        />
      </Dialog>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 104, // clears the floating bottom toolbar
  },
  contentWide: { maxWidth: 1100, paddingHorizontal: 24 },
  intro: { marginHorizontal: 8, marginBottom: 26 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 44, height: 44, borderRadius: 11 },
  brandTitle: {
    flexShrink: 1,
    fontSize: 22,
    lineHeight: 34,
    fontWeight: '600',
  },
  introText: { fontSize: 16, lineHeight: 25, marginTop: 8 },
  strip: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 16,
  },
  stripText: { flex: 1, fontSize: 15, lineHeight: 23 },
  stripAction: { fontSize: 15, lineHeight: 23, fontWeight: '600' },
  nowPlaying: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nowPlayingText: { flex: 1, minWidth: 0 },
  nowPlayingTitle: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
  nowPlayingMeta: { fontSize: 14, lineHeight: 21 },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingTop: 6 },
  gridCentered: { justifyContent: 'center', paddingTop: 20 },
  tile: { alignItems: 'center', paddingHorizontal: 4, marginBottom: 20 },
  tilePressed: { opacity: 0.65 },
  circle: {
    overflow: 'hidden',
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  tileTitle: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
  tileTitleWide: { fontSize: 18, lineHeight: 27 },
  sectionTitle: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 10,
    marginHorizontal: 8,
  },
  sectionTitleCentered: { textAlign: 'center' },
});
