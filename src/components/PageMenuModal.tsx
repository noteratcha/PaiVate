import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Bookmark,
  BookmarkCheck,
  Clock,
  Columns2,
  LayoutGrid,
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
  isSplitView: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onClose: () => void;
  onToggleSplitView: () => void;
  onOpenSplitPicker?: () => void;
  onShare: () => void;
  onToggleBookmark: () => void;
  onToggleDesktopMode: () => void;
  onFindInPage: () => void;
  onReload: () => void;
  onOpenBookmarks: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export const PageMenuModal: React.FC<PageMenuModalProps> = ({
  visible,
  hasUrl,
  isBookmarked,
  isDesktopMode,
  isSplitView,
  theme,
  t,
  onClose,
  onToggleSplitView,
  onOpenSplitPicker,
  onShare,
  onToggleBookmark,
  onToggleDesktopMode,
  onFindInPage,
  onReload,
  onOpenBookmarks,
  onOpenHistory,
  onOpenSettings,
}) => {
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
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.handleBar} />

          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              {t.appName}
            </Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <X size={20} color={theme.textSecondary} />
            </Pressable>
          </View>

          {hasUrl ? (
            <View
              style={[
                styles.group,
                { backgroundColor: theme.surfaceSecondary },
              ]}
            >
              <Pressable
                onPress={() => {
                  onToggleBookmark();
                  onClose();
                }}
                style={styles.row}
              >
                {isBookmarked ? (
                  <BookmarkCheck size={20} color={theme.accent} />
                ) : (
                  <Bookmark size={20} color={theme.text} />
                )}
                <Text style={[styles.rowText, { color: theme.text }]}>
                  {isBookmarked ? t.removeBookmark : t.addBookmark}
                </Text>
              </Pressable>

              <View
                style={[styles.divider, { backgroundColor: theme.border }]}
              />

              <Pressable
                onPress={() => {
                  onToggleDesktopMode();
                  onClose();
                }}
                style={styles.row}
              >
                {isDesktopMode ? (
                  <Smartphone size={20} color={theme.accent} />
                ) : (
                  <Monitor size={20} color={theme.text} />
                )}
                <Text style={[styles.rowText, { color: theme.text }]}>
                  {isDesktopMode ? t.mobileSite : t.desktopSite}
                </Text>
              </Pressable>

              <View
                style={[styles.divider, { backgroundColor: theme.border }]}
              />

              <Pressable
                onPress={() => {
                  onClose();
                  onFindInPage();
                }}
                style={styles.row}
              >
                <Search size={20} color={theme.text} />
                <Text style={[styles.rowText, { color: theme.text }]}>
                  {t.findInPage}
                </Text>
              </Pressable>

              <View
                style={[styles.divider, { backgroundColor: theme.border }]}
              />

              <Pressable
                onPress={() => {
                  onClose();
                  onShare();
                }}
                style={styles.row}
              >
                <Share2 size={20} color={theme.text} />
                <Text style={[styles.rowText, { color: theme.text }]}>
                  {t.share}
                </Text>
              </Pressable>

              <View
                style={[styles.divider, { backgroundColor: theme.border }]}
              />

              <Pressable
                onPress={() => {
                  onReload();
                  onClose();
                }}
                style={styles.row}
              >
                <RotateCw size={20} color={theme.text} />
                <Text style={[styles.rowText, { color: theme.text }]}>
                  {t.reload}
                </Text>
              </Pressable>
            </View>
          ) : null}

          <View
            style={[styles.group, { backgroundColor: theme.surfaceSecondary }]}
          >
            <Pressable
              onPress={() => {
                onToggleSplitView();
                onClose();
              }}
              style={styles.row}
            >
              <Columns2
                size={20}
                color={isSplitView ? theme.accent : theme.text}
              />
              <Text style={[styles.rowText, { color: theme.text }]}>
                {isSplitView ? t.exitSplitView : t.splitView}
              </Text>
            </Pressable>

            {isSplitView && onOpenSplitPicker ? (
              <>
                <View
                  style={[styles.divider, { backgroundColor: theme.border }]}
                />
                <Pressable
                  onPress={() => {
                    onClose();
                    onOpenSplitPicker();
                  }}
                  style={styles.row}
                >
                  <LayoutGrid size={20} color={theme.accent} />
                  <Text style={[styles.rowText, { color: theme.text }]}>
                    {t.chooseSplitApp}
                  </Text>
                </Pressable>
              </>
            ) : null}
          </View>

          <View
            style={[styles.group, { backgroundColor: theme.surfaceSecondary }]}
          >
            <Pressable
              onPress={() => {
                onClose();
                onOpenBookmarks();
              }}
              style={styles.row}
            >
              <Bookmark size={20} color={theme.accent} />
              <Text style={[styles.rowText, { color: theme.text }]}>
                {t.bookmarks}
              </Text>
            </Pressable>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <Pressable
              onPress={() => {
                onClose();
                onOpenHistory();
              }}
              style={styles.row}
            >
              <Clock size={20} color={theme.accent} />
              <Text style={[styles.rowText, { color: theme.text }]}>
                {t.history}
              </Text>
            </Pressable>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />

            <Pressable
              onPress={() => {
                onClose();
                onOpenSettings();
              }}
              style={styles.row}
            >
              <Settings size={20} color={theme.accent} />
              <Text style={[styles.rowText, { color: theme.text }]}>
                {t.settings}
              </Text>
            </Pressable>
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 34,
    gap: 14,
  },
  handleBar: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(148,163,184,0.4)',
    alignSelf: 'center',
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  group: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    height: 50,
  },
  rowText: {
    fontSize: 15,
    fontWeight: '500',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 50,
  },
});
