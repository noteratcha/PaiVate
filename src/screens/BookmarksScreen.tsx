import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Bookmark as BookmarkIcon,
  Folder,
  FolderPlus,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react-native';
import { SiteIcon } from '../components/SiteIcon';
import {
  Chip,
  Dialog,
  EmptyState,
  Field,
  IconButton,
  ScreenHeader,
} from '../components/ui';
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
        <ScreenHeader
          title={t.bookmarks}
          closeLabel={t.close}
          theme={theme}
          onClose={onClose}
        >
          <IconButton
            icon={FolderPlus}
            label={t.newFolder}
            theme={theme}
            onPress={() => setFolderModalVisible(true)}
          />
          <IconButton
            icon={Plus}
            label={t.addBookmark}
            theme={theme}
            size={24}
            onPress={openAddBookmark}
          />
        </ScreenHeader>

        {folders.length > 0 ? (
          <View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.folderBar}
            >
              <Chip
                label={t.allBookmarks}
                theme={theme}
                selected={selectedFolderId === null}
                onPress={() => setSelectedFolderId(null)}
              />
              {folders.map((folder) => (
                <Chip
                  key={folder.id}
                  icon={Folder}
                  label={folder.name}
                  theme={theme}
                  selected={selectedFolderId === folder.id}
                  onPress={() => setSelectedFolderId(folder.id)}
                  onLongPress={() =>
                    handleDeleteFolder(folder.id, folder.name)
                  }
                />
              ))}
            </ScrollView>
          </View>
        ) : null}

        <FlatList
          data={filteredBookmarks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              icon={BookmarkIcon}
              text={t.emptyBookmarks}
              theme={theme}
            />
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                onSelectUrl(item.url);
                onClose();
              }}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              style={({ pressed }) => [
                styles.row,
                pressed && { backgroundColor: theme.surfaceSecondary },
              ]}
            >
              <SiteIcon
                url={item.url}
                title={item.title}
                size={34}
                emptyIconColor={theme.textSecondary}
              />
              <View style={styles.meta}>
                <Text
                  numberOfLines={1}
                  style={[styles.title, { color: theme.text }]}
                >
                  {item.title}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.subtext, { color: theme.textSecondary }]}
                >
                  {getDisplayHost(item.url)}
                </Text>
              </View>
              <View style={styles.actions}>
                <IconButton
                  icon={Pencil}
                  label={`${t.edit} ${item.title}`}
                  theme={theme}
                  size={18}
                  color={theme.textSecondary}
                  onPress={() => openEditBookmark(item)}
                />
                <IconButton
                  icon={Trash2}
                  label={`${t.delete} ${item.title}`}
                  theme={theme}
                  size={18}
                  color={theme.textSecondary}
                  onPress={() => removeBookmark(item.id)}
                />
              </View>
            </Pressable>
          )}
        />

        <Dialog
          visible={editorVisible}
          title={editingBookmark ? t.edit : t.addBookmark}
          theme={theme}
          cancelLabel={t.cancel}
          confirmLabel={t.save}
          confirmDisabled={!urlInput.trim()}
          onCancel={() => setEditorVisible(false)}
          onConfirm={handleSaveBookmark}
        >
          <Field
            theme={theme}
            value={titleInput}
            onChangeText={setTitleInput}
            placeholder={t.bookmarkTitle}
          />
          <Field
            theme={theme}
            value={urlInput}
            onChangeText={setUrlInput}
            placeholder={t.bookmarkUrl}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
          {folders.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.folderPicker}
            >
              <Chip
                label={t.noFolder}
                theme={theme}
                selected={folderSelection === null}
                onPress={() => setFolderSelection(null)}
              />
              {folders.map((folder) => (
                <Chip
                  key={folder.id}
                  label={folder.name}
                  theme={theme}
                  selected={folderSelection === folder.id}
                  onPress={() => setFolderSelection(folder.id)}
                />
              ))}
            </ScrollView>
          ) : null}
        </Dialog>

        <Dialog
          visible={folderModalVisible}
          title={t.newFolder}
          theme={theme}
          cancelLabel={t.cancel}
          confirmLabel={t.add}
          confirmDisabled={!folderNameInput.trim()}
          onCancel={() => setFolderModalVisible(false)}
          onConfirm={handleSaveFolder}
        >
          <Field
            theme={theme}
            value={folderNameInput}
            onChangeText={setFolderNameInput}
            placeholder={t.folderName}
          />
        </Dialog>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  folderBar: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  folderPicker: { gap: 8 },
  listContent: { flexGrow: 1, paddingBottom: 24 },
  row: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingLeft: 20,
    paddingRight: 8,
    paddingVertical: 7,
  },
  meta: { flex: 1, minWidth: 0 },
  title: { fontSize: 16, lineHeight: 24 },
  subtext: { fontSize: 14, lineHeight: 21 },
  actions: { flexDirection: 'row' },
});
