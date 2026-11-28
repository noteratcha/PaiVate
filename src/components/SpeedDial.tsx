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
import { Plus, Search, ShieldCheck, X } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { useBookmarksStore } from '../store/useBookmarksStore';
import { SpeedDialItem, ThemePalette } from '../types';

interface SpeedDialProps {
  isPrivate: boolean;
  isCarLayout?: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onNavigate: (input: string) => void;
}

export const SpeedDial: React.FC<SpeedDialProps> = ({
  isPrivate,
  isCarLayout = false,
  theme,
  t,
  onNavigate,
}) => {
  const speedDial = useBookmarksStore((s) => s.speedDial);
  const addSpeedDial = useBookmarksStore((s) => s.addSpeedDial);
  const updateSpeedDial = useBookmarksStore((s) => s.updateSpeedDial);
  const removeSpeedDial = useBookmarksStore((s) => s.removeSpeedDial);

  const [query, setQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<SpeedDialItem | null>(null);
  const [titleInput, setTitleInput] = useState('');
  const [urlInput, setUrlInput] = useState('');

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

      <View
        style={[
          styles.searchBox,
          isCarLayout && styles.searchBoxCar,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
          },
        ]}
      >
        <Search size={isCarLayout ? 22 : 18} color={theme.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearchSubmit}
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

      <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
        {t.speedDialTitle}
      </Text>

      <View style={[styles.grid, isCarLayout && styles.gridCar]}>
        {speedDial.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => onNavigate(item.url)}
            onLongPress={() => handleLongPress(item)}
            style={[styles.tile, isCarLayout && styles.tileCar]}
          >
            <View
              style={[
                styles.tileIconBox,
                isCarLayout && styles.tileIconBoxCar,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            >
              {item.faviconUrl ? (
                <Image
                  source={{ uri: item.faviconUrl }}
                  style={[styles.favicon, isCarLayout && styles.faviconCar]}
                />
              ) : (
                <Text style={[styles.fallbackLetter, { color: theme.accent }]}>
                  {item.title.slice(0, 1).toUpperCase()}
                </Text>
              )}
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
          style={[styles.tile, isCarLayout && styles.tileCar]}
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
              onChangeText={setUrlInput}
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

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setModalVisible(false)}
                style={[
                  styles.modalBtn,
                  { backgroundColor: theme.surfaceSecondary },
                ]}
              >
                <Text style={[styles.modalBtnText, { color: theme.text }]}>
                  {t.cancel}
                </Text>
              </Pressable>
              <Pressable
                onPress={handleSaveShortcut}
                style={[styles.modalBtn, { backgroundColor: theme.accent }]}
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
    paddingHorizontal: 20,
    paddingTop: 36,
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
    alignItems: 'center',
    marginBottom: 24,
  },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  logoLetter: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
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
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    gap: 10,
    marginBottom: 28,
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
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 14,
    letterSpacing: 0.2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  gridCar: {
    gap: 20,
  },
  tile: {
    width: '21%',
    alignItems: 'center',
    marginBottom: 8,
  },
  tileCar: {
    width: 108,
    marginBottom: 12,
  },
  tileIconBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  tileIconBoxCar: {
    width: 74,
    height: 74,
    borderRadius: 20,
    marginBottom: 8,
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
  fallbackLetter: {
    fontSize: 20,
    fontWeight: '700',
  },
  tileTitle: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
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
    borderRadius: 18,
    borderWidth: 1,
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
    height: 44,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
  modalBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  modalBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
