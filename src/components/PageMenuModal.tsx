import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Bookmark,
  BookmarkCheck,
  Cast,
  ChevronRight,
  Clock,
  Monitor,
  RotateCw,
  Search,
  Settings,
  Share2,
  Smartphone,
  X,
} from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';

interface PageMenuModalProps {
  visible: boolean;
  hasUrl: boolean;
  isBookmarked: boolean;
  isDesktopMode: boolean;
  pageTextZoom?: number;
  theme: ThemePalette;
  t: TranslationStrings;
  onClose: () => void;
  onShare: () => void;
  onToggleBookmark: () => void;
  onToggleDesktopMode: () => void;
  onFindInPage: () => void;
  onReload: () => void;
  /** Left out where casting is not available (iOS, Expo Go). */
  onCast?: () => void;
  onChangeTextZoom?: (delta: -1 | 1) => void;
  onResetTextZoom?: () => void;
  onOpenBookmarks: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

type IconComponent = React.ComponentType<{ size?: number; color?: string }>;

export const PageMenuModal: React.FC<PageMenuModalProps> = ({
  visible,
  hasUrl,
  isBookmarked,
  isDesktopMode,
  pageTextZoom = 100,
  theme,
  t,
  onClose,
  onShare,
  onToggleBookmark,
  onToggleDesktopMode,
  onFindInPage,
  onReload,
  onCast,
  onChangeTextZoom,
  onResetTextZoom,
  onOpenBookmarks,
  onOpenHistory,
  onOpenSettings,
}) => {
  const insets = useSafeAreaInsets();

  /** Square quick-action tile for page actions (icon + short label). */
  const renderTile = (
    key: string,
    Icon: IconComponent,
    label: string,
    active: boolean,
    a11yLabel: string,
    onPress: () => void
  ) => (
    <Pressable
      key={key}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        styles.tile,
        {
          backgroundColor: active ? theme.accentSoft : theme.surfaceSecondary,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Icon size={22} color={active ? theme.accent : theme.text} />
      <Text
        numberOfLines={1}
        style={[
          styles.tileLabel,
          { color: active ? theme.accent : theme.text },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );

  /** Full-width list row with tinted icon square and chevron. */
  const renderRow = (
    Icon: IconComponent,
    label: string,
    onPress: () => void,
    options: { active?: boolean; showChevron?: boolean } = {}
  ) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.row,
        pressed && { backgroundColor: theme.border },
      ]}
    >
      <View style={[styles.rowIcon, { backgroundColor: theme.accentSoft }]}>
        <Icon size={18} color={theme.accent} />
      </View>
      <Text
        numberOfLines={1}
        style={[
          styles.rowText,
          { color: options.active ? theme.accent : theme.text },
        ]}
      >
        {label}
      </Text>
      {options.showChevron ? (
        <ChevronRight size={18} color={theme.textSecondary} />
      ) : null}
    </Pressable>
  );

  const divider = (key: string) => (
    <View
      key={key}
      style={[styles.divider, { backgroundColor: theme.border }]}
    />
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              paddingBottom: Math.max(insets.bottom, 16) + 8,
            },
          ]}
        >
          <View
            style={[styles.handleBar, { backgroundColor: theme.border }]}
          />

          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              {t.menu}
            </Text>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={t.close}
              style={({ pressed }) => [
                styles.closeBtn,
                {
                  backgroundColor: theme.surfaceSecondary,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <X size={18} color={theme.textSecondary} />
            </Pressable>
          </View>

          {hasUrl ? (
            <View style={styles.tileGrid}>
              {renderTile(
                'bookmark',
                isBookmarked ? BookmarkCheck : Bookmark,
                isBookmarked ? t.quickBookmarked : t.quickBookmark,
                isBookmarked,
                isBookmarked ? t.removeBookmark : t.addBookmark,
                () => {
                  onToggleBookmark();
                  onClose();
                }
              )}
              {renderTile(
                'desktop',
                isDesktopMode ? Monitor : Smartphone,
                isDesktopMode ? t.quickDesktop : t.quickMobile,
                isDesktopMode,
                isDesktopMode ? t.mobileSite : t.desktopSite,
                () => {
                  onToggleDesktopMode();
                  onClose();
                }
              )}
              {renderTile('find', Search, t.quickFind, false, t.findInPage, () => {
                onClose();
                onFindInPage();
              })}
              {renderTile('share', Share2, t.share, false, t.share, () => {
                onClose();
                onShare();
              })}
              {renderTile('reload', RotateCw, t.reload, false, t.reload, () => {
                onReload();
                onClose();
              })}
            </View>
          ) : null}

          {hasUrl && onCast ? (
            <View
              style={[styles.group, { backgroundColor: theme.surfaceSecondary }]}
            >
              {renderRow(Cast, t.castToTv, () => {
                onClose();
                onCast();
              })}
            </View>
          ) : null}

          {onChangeTextZoom ? (
            <View
              style={[
                styles.zoomBar,
                { backgroundColor: theme.surfaceSecondary },
              ]}
            >
              <Text style={[styles.zoomLabel, { color: theme.text }]}>
                {t.pageTextZoomButton} · {t.pageTextZoom}
              </Text>
              <View style={styles.zoomControls}>
                <Pressable
                  onPress={() => onChangeTextZoom(-1)}
                  accessibilityRole="button"
                  accessibilityLabel={`${t.pageTextZoom} -`}
                  style={[styles.zoomBtn, { backgroundColor: theme.surface }]}
                >
                  <Text style={[styles.zoomBtnText, { color: theme.text }]}>
                    −
                  </Text>
                </Pressable>
                <Pressable
                  onPress={onResetTextZoom}
                  accessibilityRole="button"
                  accessibilityLabel={`${t.pageTextZoom} ${pageTextZoom}%`}
                  style={[
                    styles.zoomValuePill,
                    {
                      backgroundColor:
                        pageTextZoom !== 100 ? theme.accentSoft : theme.surface,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.zoomValueText,
                      {
                        color:
                          pageTextZoom !== 100 ? theme.accent : theme.text,
                      },
                    ]}
                  >
                    {pageTextZoom}%
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => onChangeTextZoom(1)}
                  accessibilityRole="button"
                  accessibilityLabel={`${t.pageTextZoom} +`}
                  style={[styles.zoomBtn, { backgroundColor: theme.surface }]}
                >
                  <Text style={[styles.zoomBtnText, { color: theme.text }]}>
                    +
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          <View
            style={[styles.group, { backgroundColor: theme.surfaceSecondary }]}
          >
            {renderRow(
              Bookmark,
              t.bookmarks,
              () => {
                onClose();
                onOpenBookmarks();
              },
              { showChevron: true }
            )}
            {divider('bookmarks-divider')}
            {renderRow(
              Clock,
              t.history,
              () => {
                onClose();
                onOpenHistory();
              },
              { showChevron: true }
            )}
            {divider('history-divider')}
            {renderRow(
              Settings,
              t.settings,
              () => {
                onClose();
                onOpenSettings();
              },
              { showChevron: true }
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 14,
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  tile: {
    flex: 1,
    minWidth: 0,
    height: 72,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 4,
  },
  tileLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  group: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    height: 52,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 56,
  },
  zoomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    marginBottom: 12,
  },
  zoomLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  zoomControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  zoomBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomBtnText: {
    fontSize: 19,
    fontWeight: '700',
  },
  zoomValuePill: {
    minWidth: 56,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomValueText: {
    fontSize: 14,
    fontWeight: '800',
  },
});
