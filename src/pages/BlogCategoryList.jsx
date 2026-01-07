import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import { 
    Title, ActionIcon, Group, Center, Paper, Text, Button, 
    Table, TextInput, Box, LoadingOverlay
} from '@mantine/core';
import { IconPencil, IconTrash, IconPlus, IconSearch } from '@tabler/icons-react';
import { useDisclosure, useDebouncedValue } from '@mantine/hooks';
import BlogCategoryModal from './BlogCategoryModal';

export default function BlogCategoryList() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpened, { open: openModal, close: closeModal }] = useDisclosure(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 500);

  const fetchCategories = () => {
    setLoading(true);
    apiClient.get('/admin/blog-categories', { params: { search: debouncedSearch } })
      .then(res => setCategories(res.data.data))
      .catch(() => toast.error("Gagal memuat kategori blog."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, [debouncedSearch]);
  
  const handleAdd = () => { setEditingCategory(null); openModal(); };
  const handleEdit = (category) => { setEditingCategory(category); openModal(); };

  const handleSubmit = async (values) => {
    const isEditing = !!editingCategory;
    const promise = isEditing 
      ? apiClient.put(`/admin/blog-categories/${editingCategory.id}`, values)
      : apiClient.post('/admin/blog-categories', values);
    
    toast.promise(promise, {
      loading: isEditing ? 'Menyimpan...' : 'Menambah...',
      success: () => { 
        fetchCategories(); 
        closeModal();
        return isEditing ? 'Kategori diperbarui!' : 'Kategori ditambahkan!'; 
      },
      error: (err) => err.response?.data?.message || 'Terjadi kesalahan.',
    });
  };

  const handleDelete = (id) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus kategori ini?")) return;

    const promise = apiClient.delete(`/admin/blog-categories/${id}`);

    toast.promise(promise, {
      loading: 'Menghapus...',
      success: () => {
        fetchCategories();
        return 'Kategori dihapus!';
      },
      error: (err) => err.response?.data?.message || 'Gagal menghapus kategori.',
    });
  };

  const rows = categories.map((cat) => (
    <Table.Tr key={cat.id}>
      <Table.Td>{cat.name}</Table.Td>
      <Table.Td>{cat.slug}</Table.Td>
      <Table.Td>
        <Group gap="xs">
          <ActionIcon variant="subtle" color="blue" onClick={() => handleEdit(cat)} title="Edit">
            <IconPencil size="1rem" />
          </ActionIcon>
          <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(cat.id)} title="Hapus">
            <IconTrash size="1rem" />
          </ActionIcon>
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <BlogCategoryModal opened={modalOpened} onClose={closeModal} onSubmit={handleSubmit} category={editingCategory} />
      
      <Group justify="space-between" mb="lg">
        <Title order={2}>Kategori Blog</Title>
        <Button onClick={handleAdd} leftSection={<IconPlus size={16} />}>Tambah Kategori</Button>
      </Group>

      <TextInput
        placeholder="Cari berdasarkan nama kategori..."
        leftSection={<IconSearch size={16} />}
        value={search}
        onChange={(event) => setSearch(event.currentTarget.value)}
        mb="md"
      />

      <Paper withBorder shadow="sm" radius="md" p="0">
        <Box pos="relative" style={{ minHeight: 200 }}>
            <LoadingOverlay visible={loading} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} />
            <Table striped highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>Nama</Table.Th>
                        <Table.Th>Slug</Table.Th>
                        <Table.Th>Aksi</Table.Th>
                    </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                    {!loading && rows.length > 0 ? rows : null}
                    {!loading && rows.length === 0 && (
                    <Table.Tr>
                        <Table.Td colSpan={3}>
                        <Center p="lg">
                            <Text c="dimmed">
                                {debouncedSearch ? `Tidak ada kategori yang cocok dengan "${debouncedSearch}"` : "Belum ada kategori blog."}
                            </Text>
                        </Center>
                        </Table.Td>
                    </Table.Tr>
                    )}
                </Table.Tbody>
            </Table>
        </Box>
      </Paper>
    </>
  );
}