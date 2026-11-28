import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Bookmark as BookmarkIcon,
  Folder,
  FolderPlus,
  Globe,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { useBookmarksStore } from '../store/useBookmarksStore';
import { Bookmark, ThemePalette } from '../types';
import { getDisplayHost } from '../utils/urlHelper';

interface BookmarksScreenProps {
  visible: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
  onClose: () => void;
  onSelectUrl: (url: string) => void;
}

export const BookmarksScreen: React.FC<BookmarksScreenProps> = ({
  visible,
  theme,
  t,
  onClose,
  onSelectUrl,
}) => {
  const bookmarks = useBookmarksStore((s) => s.bookmarks);
  const folders = useBookmarksStore((s) => s.folders);
  const addBookmark = useBookmarksStore((s) => s.addBookmark);
  const updateBookmark = useBookmarksStore((s) => s.updateBookmark);
  const removeBookmark = useBookmarksStore((s) => s.removeBookmark);
  const addFolder = useBookmarksStore((s) => s.addFolder);
  const removeFolder = useBookmarksStore((s) => s.removeFolder);

  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [editorVisible, setEditorVisible] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);
  const [titleInput, setTitleInput] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [folderSelection, setFolderSelection] = useState<string | null>(null);

  const [folderModalVisible, setFolderModalVisible] = useState(false);
  const [folderNameInput, setFolderNameInput] = useState('');

  const filteredBookmarks = useMemo(() => {
    if (selectedFolderId === null) {
      return bookmarks;
    }
    return bookmarks.filter((bm) => bm.folderId === selectedFolderId);
  }, [bookmarks, selectedFolderId]);

  const openAddBookmark = () => {
    setEditingBookmark(null);
    setTitleInput('');
    setUrlInput('');
    setFolderSelection(selectedFolderId);
    setEditorVisible(true);
  };

  const openEditBookmark = (bm: Bookmark) => {
    setEditingBookmark(bm);
    setTitleInput(bm.title);
    setUrlInput(bm.url);
    setFolderSelection(bm.folderId);
    setEditorVisible(true);
  };

  const handleSaveBookmark = () => {
    if (!urlInput.trim()) return;
    if (editingBookmark) {
      updateBookmark(editingBookmark.id, {
        title: titleInput.trim() || getDisplayHost(urlInput),
        url: urlInput.trim(),
        folderId: folderSelection,
      });
    } else {
      addBookmark(titleInput, urlInput, folderSelection);
    }
    setEditorVisible(false);
  };

  const handleSaveFolder = () => {
    if (!folderNameInput.trim()) return;
    addFolder(folderNameInput);
    setFolderNameInput('');
    setFolderModalVisible(false);
  };

  const handleDeleteFolder = (id: string, name: string) => {
    Alert.alert(t.delete, name, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.delete,
        style: 'destructive',
        onPress: () => {
          if (selectedFolderId === id) {
            setSelectedFolderId(null);
          }
          removeFolder(id);
        },
      },
    ]);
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
        <View
          style={[
            styles.header,
            { backgroundColor: theme.surface, borderBottomColor: theme.border },
          ]}
        >
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            {t.bookmarks}
          </Text>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => setFolderModalVisible(true)}
              style={styles.iconBtn}
              accessibilityLabel={t.newFolder}
            >
              <FolderPlus size={20} color={theme.accent} />
            </Pressable>
            <Pressable
              onPress={openAddBookmark}
              style={styles.iconBtn}
              accessibilityLabel={t.addBookmark}
            >
              <Plus size={22} color={theme.accent} />
            </Pressable>
            <Pressable
              onPress={onClose}
              style={styles.iconBtn}
              accessibilityLabel={t.close}
            >
              <X size={22} color={theme.textSecondary} />
            </Pressable>
          </View>
        </View>

        <View
          style={[
            styles.folderBar,
            { borderBottomColor: theme.border, backgroundColor: theme.surface },
          ]}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.folderBarContent}
          >
            <Pressable
              onPress={() => setSelectedFolderId(null)}
              style={[
                styles.folderPill,
                {
                  backgroundColor:
                    selectedFolderId === null
                      ? theme.accent
                      : theme.surfaceSecondary,
                },
              ]}
            >
              <Text
                style={[
                  styles.folderPillText,
                  {
                    color: selectedFolderId === null ? '#FFFFFF' : theme.text,
                  },
                ]}
              >
                {t.allBookmarks}
              </Text>
            </Pressable>

            {folders.map((folder) => {
              const active = selectedFolderId === folder.id;
              return (
                <Pressable
                  key={folder.id}
                  onPress={() => setSelectedFolderId(folder.id)}
                  onLongPress={() => handleDeleteFolder(folder.id, folder.name)}
                  style={[
                    styles.folderPill,
                    {
                      backgroundColor: active
                        ? theme.accent
                        : theme.surfaceSecondary,
                    },
                  ]}
                >
                  <Folder size={13} color={active ? '#FFFFFF' : theme.accent} />
                  <Text
                    style={[
                      styles.folderPillText,
                      { color: active ? '#FFFFFF' : theme.text },
                    ]}
                  >
                    {folder.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <FlatList
          data={filteredBookmarks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <BookmarkIcon size={36} color={theme.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                {t.emptyBookmarks}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                onSelectUrl(item.url);
                onClose();
              }}
              style={[
                styles.itemRow,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            >
              <View
                style={[
                  styles.faviconBox,
                  { backgroundColor: theme.surfaceSecondary },
                ]}
              >
                {item.faviconUrl ? (
                  <Image
                    source={{ uri: item.faviconUrl }}
                    style={styles.favicon}
                  />
                ) : (
                  <Globe size={18} color={theme.textSecondary} />
                )}
              </View>

              <View style={styles.itemMeta}>
                <Text
                  numberOfLines={1}
                  style={[styles.itemTitle, { color: theme.text }]}
                >
                  {item.title}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.itemUrl, { color: theme.textSecondary }]}
                >
                  {getDisplayHost(item.url)}
                </Text>
              </View>

              <Pressable
                onPress={() => openEditBookmark(item)}
                style={styles.rowAction}
                accessibilityLabel={t.edit}
              >
                <Pencil size={16} color={theme.textSecondary} />
              </Pressable>
              <Pressable
                onPress={() => removeBookmark(item.id)}
                style={styles.rowAction}
                accessibilityLabel={t.delete}
              >
                <Trash2 size={16} color={theme.danger} />
              </Pressable>
            </Pressable>
          )}
        />

        {/* Bookmark Add / Edit Modal */}
        <Modal
          visible={editorVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setEditorVisible(false)}
        >
          <View style={styles.dialogBackdrop}>
            <View
              style={[
                styles.dialogCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.dialogTitle, { color: theme.text }]}>
                {editingBookmark ? t.edit : t.addBookmark}
              </Text>

              <TextInput
                value={titleInput}
                onChangeText={setTitleInput}
                placeholder={t.bookmarkTitle}
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.dialogInput,
                  { backgroundColor: theme.surfaceSecondary, color: theme.text },
                ]}
              />

              <TextInput
                value={urlInput}
                onChangeText={setUrlInput}
                placeholder={t.bookmarkUrl}
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                style={[
                  styles.dialogInput,
                  { backgroundColor: theme.surfaceSecondary, color: theme.text },
                ]}
              />

              {folders.length > 0 ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.folderPickerRow}
                >
                  <Pressable
                    onPress={() => setFolderSelection(null)}
                    style={[
                      styles.folderPill,
                      {
                        backgroundColor:
                          folderSelection === null
                            ? theme.accent
                            : theme.surfaceSecondary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.folderPillText,
                        {
                          color:
                            folderSelection === null ? '#FFFFFF' : theme.text,
                        },
                      ]}
                    >
                      {t.noFolder}
                    </Text>
                  </Pressable>
                  {folders.map((folder) => {
                    const selected = folderSelection === folder.id;
                    return (
                      <Pressable
                        key={folder.id}
                        onPress={() => setFolderSelection(folder.id)}
                        style={[
                          styles.folderPill,
                          {
                            backgroundColor: selected
                              ? theme.accent
                              : theme.surfaceSecondary,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.folderPillText,
                            { color: selected ? '#FFFFFF' : theme.text },
                          ]}
                        >
                          {folder.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              ) : null}

              <View style={styles.dialogActions}>
                <Pressable
                  onPress={() => setEditorVisible(false)}
                  style={[
                    styles.dialogBtn,
                    { backgroundColor: theme.surfaceSecondary },
                  ]}
                >
                  <Text style={[styles.dialogBtnText, { color: theme.text }]}>
                    {t.cancel}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleSaveBookmark}
                  style={[styles.dialogBtn, { backgroundColor: theme.accent }]}
                >
                  <Text style={[styles.dialogBtnText, { color: '#FFFFFF' }]}>
                    {t.save}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        {/* New Folder Modal */}
        <Modal
          visible={folderModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setFolderModalVisible(false)}
        >
          <View style={styles.dialogBackdrop}>
            <View
              style={[
                styles.dialogCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.dialogTitle, { color: theme.text }]}>
                {t.newFolder}
              </Text>
              <TextInput
                value={folderNameInput}
                onChangeText={setFolderNameInput}
                placeholder={t.folderName}
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.dialogInput,
                  { backgroundColor: theme.surfaceSecondary, color: theme.text },
                ]}
              />
              <View style={styles.dialogActions}>
                <Pressable
                  onPress={() => setFolderModalVisible(false)}
                  style={[
                    styles.dialogBtn,
                    { backgroundColor: theme.surfaceSecondary },
                  ]}
                >
                  <Text style={[styles.dialogBtnText, { color: theme.text }]}>
                    {t.cancel}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleSaveFolder}
                  style={[styles.dialogBtn, { backgroundColor: theme.accent }]}
                >
                  <Text style={[styles.dialogBtnText, { color: '#FFFFFF' }]}>
                    {t.add}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  folderBar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  folderBarContent: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  folderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  folderPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listContent: {
    padding: 14,
    gap: 10,
    flexGrow: 1,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  faviconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favicon: {
    width: 22,
    height: 22,
    borderRadius: 4,
  },
  itemMeta: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  itemUrl: {
    fontSize: 12,
  },
  rowAction: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '500',
  },
  dialogBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 24,
  },
  dialogCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  dialogTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  dialogInput: {
    height: 44,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  folderPickerRow: {
    gap: 8,
    paddingVertical: 4,
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
  dialogBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  dialogBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
