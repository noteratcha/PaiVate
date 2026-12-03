import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Clock, Crown, Plus, ShieldCheck, X } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { useBookmarksStore } from '../store/useBookmarksStore';
import { AppLanguage, SpeedDialItem, ThemePalette } from '../types';
import { formatRemainingQuotaWithPrefix } from '../utils/dailyQuota';
import { SiteIcon } from './SiteIcon';
import LOGO from '../../assets/splash-icon.png';

interface SpeedDialProps {
  isPrivate: boolean;
  isCarLayout?: boolean;
  showQuotaBanner?: boolean;
  remainingQuotaSeconds?: number;
  language?: AppLanguage;
  theme: ThemePalette;
  t: TranslationStrings;
  onNavigate: (input: string) => void;
  onOpenPaywall?: () => void;
}

/**
 * Home page shortcuts. Defaults are the video sites (YouTube, Netflix, WeTV,
 * iQIYI, Viu); users can add, edit and remove shortcuts like any browser.
 * Icons are neutral monograms — no third-party brand logos (Google Play
 * Impersonation / IP policies, 2026-12-03).
 */
export const SpeedDial: React.FC<SpeedDialProps> = ({
  isPrivate,
  isCarLayout = false,
  showQuotaBanner = false,
  remainingQuotaSeconds = 3600,
  language = 'th',
  theme,
  t,
  onNavigate,
  onOpenPaywall,
}) => {
  const speedDial = useBookmarksStore((s) => s.speedDial);
  const addSpeedDial = useBookmarksStore((s) => s.addSpeedDial);
  const updateSpeedDial = useBookmarksStore((s) => s.updateSpeedDial);
  const removeSpeedDial = useBookmarksStore((s) => s.removeSpeedDial);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<SpeedDialItem | null>(null);
  const [titleInput, setTitleInput] = useState('');
  const [urlInput, setUrlInput] = useState('');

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

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.content, isCarLayout && styles.contentCar]}
      keyboardShouldPersistTaps="handled"
    >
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

      <Text
        style={[
          styles.sectionLabel,
          isCarLayout && styles.sectionLabelCar,
          { color: theme.text },
        ]}
      >
        {t.speedDialTitle}
      </Text>

      <View style={[styles.grid, isCarLayout && styles.gridCar]}>
        {speedDial.map((item) => (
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
  logoImage: {
    width: 44,
    height: 44,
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
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 3,
  },
  privateDesc: {
    fontSize: 14.5,
    lineHeight: 18,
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
  // 3 per row on phones: bigger icons and labels, easier to tap and read.
  tile: {
    width: '33.333%',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 10,
    borderRadius: 18,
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
    width: 76,
    height: 76,
    borderRadius: 22,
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
    fontSize: 13.5,
    fontWeight: '600',
    textAlign: 'center',
    maxWidth: '100%',
  },
  tileTitleCar: {
    fontSize: 15.5,
    fontWeight: '600',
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
    fontSize: 14.5,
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
    fontSize: 16,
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
    fontSize: 16,
    fontWeight: '700',
  },
});
