import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import { 
    Table, Title, Badge, ActionIcon, Group, Center, Paper, 
    Text, Button, Image, TextInput, Box, LoadingOverlay, Modal 
} from '@mantine/core';
import { IconPencil, IconTrash, IconPlus, IconSearch } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { useDisclosure, useDebouncedValue } from '@mantine/hooks';

export default function BlogList() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [blogToDelete, setBlogToDelete] = useState(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 500);

  const fetchBlogs = () => {
    setLoading(true);
    apiClient.get('/admin/blogs', { params: { search: debouncedSearch } })
      .then(res => {
        const data = res.data.data;
        setBlogs(Array.isArray(data) ? data : []);
      })
      .catch(() => toast.error("Gagal memuat artikel."))
      .finally(() => setLoading(false));
  };
  
  useEffect(() => { fetchBlogs(); }, [debouncedSearch]);

  const handleDeleteClick = (blog) => {
    setBlogToDelete(blog);
    openDeleteModal();
  };

  const confirmDelete = () => {
    if (!blogToDelete) return;
    const promise = apiClient.delete(`/admin/blogs/${blogToDelete.slug}`);
    toast.promise(promise, {
      loading: 'Menghapus artikel...',
      success: () => {
        closeDeleteModal();
        fetchBlogs();
        return 'Artikel berhasil dihapus!';
      },
      error: (err) => err.response?.data?.message || 'Gagal menghapus artikel.',
    });
  };

  const rows = Array.isArray(blogs) ? blogs.map((blog) => (
    <Table.Tr key={blog.id}>
      <Table.Td>
        <Image 
          src={blog.main_image_url} 
          h={50} 
          w={80} 
          radius="sm" 
          fit="cover" 
          fallbackSrc="https://via.placeholder.com/160x100?text=No+Image" 
        />
      </Table.Td>
      <Table.Td>{String(blog.title || '')}</Table.Td>
      <Table.Td>
        {typeof blog.category === 'object' ? blog.category?.name : String(blog.category || '-')}
      </Table.Td>
      <Table.Td>
        {typeof blog.author === 'object' ? blog.author?.name : String(blog.author || '-')}
      </Table.Td>
      <Table.Td>
        {blog.is_visible ? <Badge color="green">Published</Badge> : <Badge color="gray">Draft</Badge>}
      </Table.Td>
      <Table.Td>
        <Group gap="xs">
          <ActionIcon component={Link} to={`/blogs/edit/${blog.slug}`} variant="subtle" color="blue" title="Edit Artikel">
            <IconPencil size="1rem" />
          </ActionIcon>
          <ActionIcon onClick={() => handleDeleteClick(blog)} variant="subtle" color="red" title="Hapus Artikel">
            <IconTrash size="1rem" />
          </ActionIcon>
        </Group>
      </Table.Td>
    </Table.Tr>
  )) : [];

  return (
    <>
      <Modal opened={deleteModalOpened} onClose={closeDeleteModal} title="Konfirmasi Hapus Artikel" centered>
        <Text>Anda yakin ingin menghapus artikel "{typeof blogToDelete?.title === 'string' ? blogToDelete.title : ''}"?</Text>
        <Group justify="flex-end" mt="md">
            <Button variant="default" onClick={closeDeleteModal}>Batal</Button>
            <Button color="red" onClick={confirmDelete}>Hapus</Button>
        </Group>
      </Modal>

      <Group justify="space-between" mb="lg">
        <Title order={2}>Daftar Artikel Blog</Title>
        <Button component={Link} to="/blogs/create" leftSection={<IconPlus size={16} />}>
          Tulis Artikel Baru
        </Button>
      </Group>

      <TextInput
        placeholder="Cari berdasarkan judul artikel..."
        leftSection={<IconSearch size={16} />}
        value={search}
        onChange={(event) => setSearch(event.currentTarget.value)}
        mb="md"
      />

      <Paper withBorder shadow="sm" radius="md" p="0">
        <Box pos="relative" style={{ minHeight: 200 }}>
            <LoadingOverlay visible={loading} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} />
            <Table verticalSpacing="sm" striped highlightOnHover>
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>Gambar</Table.Th>
                        <Table.Th>Judul</Table.Th>
                        <Table.Th>Kategori</Table.Th>
                        <Table.Th>Penulis</Table.Th>
                        <Table.Th>Status</Table.Th>
                        <Table.Th>Aksi</Table.Th>
                    </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                    {!loading && rows.length > 0 ? rows : null}
                    {!loading && rows.length === 0 && (
                    <Table.Tr>
                        <Table.Td colSpan={6}>
                        <Center p="lg">
                            <Text c="dimmed">
                                {debouncedSearch ? `Tidak ada artikel yang cocok dengan "${debouncedSearch}"` : "Belum ada artikel."}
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