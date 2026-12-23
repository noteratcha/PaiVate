import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ALargeSmall,
  Bookmark,
  Cast,
  Clock,
  Minus,
  Monitor,
  Navigation,
  Plus,
  Search,
  Settings,
  Share2,
  Star,
} from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';
import { Divider, IconButton, Row, Sheet, SwitchRow } from './ui';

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
  /** Left out where casting is not available (iOS, Expo Go). */
  onCast?: () => void;
  /** Left out in builds without a Google Maps key and in Private mode. */
  onStartNavigation?: () => void;
  onChangeTextZoom: (delta: -1 | 1) => void;
  onResetTextZoom: () => void;
  onOpenBookmarks: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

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
  onCast,
  onStartNavigation,
  onChangeTextZoom,
  onResetTextZoom,
  onOpenBookmarks,
  onOpenHistory,
  onOpenSettings,
}) => {
  const closeThen = (action: () => void) => () => {
    onClose();
    action();
  };

  return (
    <Sheet
      visible={visible}
      theme={theme}
      closeLabel={t.close}
      onClose={onClose}
    >
      <Row
        icon={Bookmark}
        title={t.bookmarks}
        theme={theme}
        onPress={closeThen(onOpenBookmarks)}
      />
      <Row
        icon={Clock}
        title={t.history}
        theme={theme}
        onPress={closeThen(onOpenHistory)}
      />
      {onStartNavigation ? (
        <Row
          icon={Navigation}
          title={t.navigate}
          theme={theme}
          onPress={closeThen(onStartNavigation)}
        />
      ) : null}
      <Row
        icon={Settings}
        title={t.settings}
        theme={theme}
        onPress={closeThen(onOpenSettings)}
      />

      <Divider theme={theme} />

      <Row
        icon={ALargeSmall}
        title={t.pageTextZoom}
        theme={theme}
        right={
          <View style={styles.zoom}>
            <IconButton
              icon={Minus}
              label={`${t.pageTextZoom} -`}
              theme={theme}
              onPress={() => onChangeTextZoom(-1)}
            />
            <Pressable
              onPress={onResetTextZoom}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`${t.pageTextZoom} ${pageTextZoom}%`}
            >
              <Text
                style={[
                  styles.zoomValue,
                  { color: pageTextZoom === 100 ? theme.text : theme.accent },
                ]}
              >
                {pageTextZoom}%
              </Text>
            </Pressable>
            <IconButton
              icon={Plus}
              label={`${t.pageTextZoom} +`}
              theme={theme}
              onPress={() => onChangeTextZoom(1)}
            />
          </View>
        }
      />

      {hasUrl ? (
        <>
          <Row
            icon={Star}
            title={isBookmarked ? t.removeBookmark : t.addBookmark}
            theme={theme}
            active={isBookmarked}
            onPress={closeThen(onToggleBookmark)}
          />
          <Row
            icon={Search}
            title={t.findInPage}
            theme={theme}
            onPress={closeThen(onFindInPage)}
          />
          <Row
            icon={Share2}
            title={t.share}
            theme={theme}
            onPress={closeThen(onShare)}
          />
          {onCast ? (
            <Row
              icon={Cast}
              title={t.castToTv}
              theme={theme}
              onPress={closeThen(onCast)}
            />
          ) : null}
          <SwitchRow
            icon={Monitor}
            title={t.desktopSite}
            theme={theme}
            value={isDesktopMode}
            onChange={closeThen(onToggleDesktopMode)}
          />
        </>
      ) : null}
    </Sheet>
  );
};

const styles = StyleSheet.create({
  zoom: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: -8,
    marginRight: -10,
  },
  zoomValue: {
    minWidth: 48,
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
