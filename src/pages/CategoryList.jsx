// --- Category Management Page (Final Professional Version) ---
// Features search, modals for CRUD, an in-place loading overlay,
// and a fix for the nested button error.

import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import { 
    Title, ActionIcon, Group, Center, Paper, Text, Button, Accordion,
    TextInput, Box, LoadingOverlay, Modal
} from '@mantine/core';
import { IconPencil, IconTrash, IconPlus, IconSearch } from '@tabler/icons-react';
import { useDisclosure, useDebouncedValue } from '@mantine/hooks';
import CategoryModal from './CategoryModal';
import SubCategoryModal from './SubCategoryModal';

export default function CategoryList() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryModalOpened, { open: openCategoryModal, close: closeCategoryModal }] = useDisclosure(false);
  const [subCategoryModalOpened, { open: openSubCategoryModal, close: closeSubCategoryModal }] = useDisclosure(false);
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  
  const [editingItem, setEditingItem] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [parentCategoryId, setParentCategoryId] = useState(null);
  
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 500);

  const fetchCategories = () => {
    setLoading(true);
    apiClient.get('/admin/categories', { params: { search: debouncedSearch } })
      .then(response => {
        setCategories(response.data.data);
      })
      .catch(() => toast.error("Gagal memuat data kategori."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, [debouncedSearch]);
  
  const handleAddCategory = () => { setEditingItem(null); openCategoryModal(); };
  const handleEditCategory = (category) => { setEditingItem(category); openCategoryModal(); };
  const handleSubmitCategory = async (values) => {
    const isEditing = !!editingItem;
    const promise = isEditing 
      ? apiClient.put(`/admin/categories/${editingItem.id}`, values)
      : apiClient.post('/admin/categories', values);
    toast.promise(promise, {
      loading: isEditing ? 'Menyimpan...' : 'Menambah...',
      success: () => { fetchCategories(); return isEditing ? 'Kategori diperbarui!' : 'Kategori ditambahkan!'; },
      error: (err) => err.response?.data?.message || 'Terjadi kesalahan.',
    });
  };

  const handleAddSubCategory = (categoryId) => { setEditingItem(null); setParentCategoryId(categoryId); openSubCategoryModal(); };
  const handleEditSubCategory = (subCategory) => { setEditingItem(subCategory); setParentCategoryId(subCategory.category_id); openSubCategoryModal(); };
  const handleSubmitSubCategory = async (values) => {
    const isEditing = !!editingItem;
    const promise = isEditing
      ? apiClient.put(`/admin/sub-categories/${editingItem.id}`, values)
      : apiClient.post('/admin/sub-categories', values);
    toast.promise(promise, {
      loading: isEditing ? 'Menyimpan...' : 'Menambah...',
      success: () => { fetchCategories(); return isEditing ? 'Subkategori diperbarui!' : 'Subkategori ditambahkan!'; },
      error: (err) => err.response?.data?.message || 'Gagal menyimpan subkategori.',
    });
  };

  const handleDeleteClick = (item, type) => {
    setItemToDelete({ ...item, type }); // type is 'category' or 'subcategory'
    openDeleteModal();
  };

  const confirmDelete = () => {
    if (!itemToDelete) return;
    const { id, type } = itemToDelete;
    const url = type === 'category' ? `/admin/categories/${id}` : `/admin/sub-categories/${id}`;
    
    const promise = apiClient.delete(url);
    toast.promise(promise, {
        loading: 'Menghapus...',
        success: () => {
            fetchCategories(); // Refresh list
            closeDeleteModal();
            return 'Berhasil dihapus!';
        },
        error: (err) => err.response?.data?.message || 'Gagal menghapus.',
    });
  };

  return (
    <>
      <CategoryModal opened={categoryModalOpened} onClose={closeCategoryModal} onSubmit={handleSubmitCategory} category={editingItem} />
      <SubCategoryModal opened={subCategoryModalOpened} onClose={closeSubCategoryModal} onSubmit={handleSubmitSubCategory} categories={categories} parentCategoryId={parentCategoryId} subCategory={editingItem} />
      <Modal opened={deleteModalOpened} onClose={closeDeleteModal} title={`Konfirmasi Hapus ${itemToDelete?.type}`} centered>
        <Text>Anda yakin ingin menghapus "{itemToDelete?.name}"? Tindakan ini tidak dapat dibatalkan.</Text>
        <Group justify="flex-end" mt="md">
            <Button variant="default" onClick={closeDeleteModal}>Batal</Button>
            <Button color="red" onClick={confirmDelete}>Hapus</Button>
        </Group>
      </Modal>
      
      <Group justify="space-between" mb="lg">
        <Title order={2}>Manajemen Kategori & Subkategori</Title>
        <Button onClick={handleAddCategory} leftSection={<IconPlus size={16} />}>Tambah Kategori</Button>
      </Group>

      <TextInput
        placeholder="Cari kategori..."
        leftSection={<IconSearch size={16} />}
        value={search}
        onChange={(event) => setSearch(event.currentTarget.value)}
        mb="md"
      />

      <Paper withBorder shadow="sm" radius="md">
        <Box pos="relative" style={{ minHeight: 150 }}>
            <LoadingOverlay visible={loading} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} />
            <Accordion variant="separated">
            {!loading && categories.length > 0 ? (
                categories.map((category) => (
                <Accordion.Item key={category.id} value={category.name}>
                    <Accordion.Control>
                        <Group justify="space-between">
                            <Text fw={500}>{category.name}</Text>
                            {/* --- THE FIX IS HERE: Stop click propagation --- */}
                            <ActionIcon.Group onClick={(e) => e.stopPropagation()}>
                                <ActionIcon variant="subtle" color="blue" onClick={() => handleEditCategory(category)}><IconPencil size="1rem" /></ActionIcon>
                                <ActionIcon variant="subtle" color="red" onClick={() => handleDeleteClick(category, 'category')}><IconTrash size="1rem" /></ActionIcon>
                            </ActionIcon.Group>
                        </Group>
                    </Accordion.Control>
                    <Accordion.Panel>
                        <Button variant="light" size="xs" leftSection={<IconPlus size={14} />} onClick={() => handleAddSubCategory(category.id)} mb="sm" ml="md">
                            Tambah Subkategori
                        </Button>
                        {category.sub_categories.length > 0 ? (
                            category.sub_categories.map(sub => (
                            <Group key={sub.id} justify="space-between" py="xs" px="md">
                                <Text c="dimmed">{sub.name}</Text>
                                <ActionIcon.Group>
                                <ActionIcon variant="subtle" color="blue" size="xs" onClick={() => handleEditSubCategory(sub)}><IconPencil size="0.8rem" /></ActionIcon>
                                <ActionIcon variant="subtle" color="red" size="xs" onClick={() => handleDeleteClick(sub, 'subcategory')}><IconTrash size="0.8rem" /></ActionIcon>
                                </ActionIcon.Group>
                            </Group>
                            ))
                        ) : (
                            <Text c="dimmed" fs="italic" px="md" py="xs">Belum ada subkategori.</Text>
                        )}
                    </Accordion.Panel>
                </Accordion.Item>
                ))
            ) : null}
            {!loading && categories.length === 0 && (
                <Center p="xl"><Text c="dimmed">{debouncedSearch ? `Tidak ada kategori yang cocok` : "Belum ada data kategori."}</Text></Center>
            )}
            </Accordion>
        </Box>
      </Paper>
    </>
  );
}