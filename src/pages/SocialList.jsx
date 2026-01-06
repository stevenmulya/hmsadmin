// --- Social Link Management Page (Professional Table Version) ---
// This version uses a standard table layout for consistency, with search
// and a professional in-place loading overlay.

import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import { 
    Table, Title, Loader, Badge, ActionIcon, Group, Center, 
    Paper, Text, Button, Modal, Image, Box, LoadingOverlay, Anchor, TextInput
} from '@mantine/core';
import { IconPencil, IconTrash, IconPlus, IconSearch } from '@tabler/icons-react';
import { useDisclosure, useDebouncedValue } from '@mantine/hooks';
import SocialModal from './SocialModal';

export default function SocialList() {
  const [socials, setSocials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpened, { open: openModal, close: closeModal }] = useDisclosure(false);
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [editingSocial, setEditingSocial] = useState(null);
  const [socialToDelete, setSocialToDelete] = useState(null);

  // --- Search State Management ---
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 500);

  const fetchSocials = () => {
    setLoading(true);
    apiClient.get('/admin/socials', { params: { search: debouncedSearch } })
      .then(res => setSocials(res.data.data))
      .catch(() => toast.error("Gagal memuat data link sosial."))
      .finally(() => setLoading(false));
  };
  
  useEffect(() => { fetchSocials(); }, [debouncedSearch]);
  
  const handleAdd = () => { setEditingSocial(null); openModal(); };
  const handleEdit = (social) => { setEditingSocial(social); openModal(); };

  const handleSubmit = (values) => {
    const formData = new FormData();
    Object.keys(values).forEach(key => {
        if (key === 'is_visible') {
            formData.append(key, values[key] ? '1' : '0');
        } else if (values[key] !== null) {
            formData.append(key, values[key]);
        }
    });
    
    const isEditing = !!editingSocial;
    if (isEditing) {
        formData.append('_method', 'POST');
    }
    
    const url = isEditing ? `/admin/socials/${editingSocial.id}` : '/admin/socials';
    const promise = apiClient.post(url, formData, { 
      headers: { 'Content-Type': 'multipart/form-data' } 
    });
    
    toast.promise(promise, {
      loading: 'Menyimpan link...',
      success: () => { fetchSocials(); closeModal(); return 'Link berhasil disimpan!'; },
      error: 'Gagal menyimpan link. Periksa kembali isian Anda.',
    });
  };

  const handleDelete = (social) => {
    setSocialToDelete(social);
    openDeleteModal();
  };

  const confirmDelete = () => {
    if (!socialToDelete) return;
    const promise = apiClient.delete(`/admin/socials/${socialToDelete.id}`);
    toast.promise(promise, {
      loading: 'Menghapus...',
      success: () => { fetchSocials(); closeDeleteModal(); return 'Link dihapus!'; },
      error: 'Gagal menghapus.',
    });
  };

  const rows = socials.map((social) => (
    <Table.Tr key={social.id}>
        <Table.Td>
            <Image src={social.logo_url} w={30} h={30} fit="contain" fallbackSrc="https://via.placeholder.com/100?text=No+Logo" />
        </Table.Td>
        <Table.Td>{social.name}</Table.Td>
        <Table.Td>{social.platform}</Table.Td>
        <Table.Td>
            <Anchor href={social.url} target="_blank" size="sm" lineClamp={1}>{social.url}</Anchor>
        </Table.Td>
        <Table.Td>{social.is_visible ? <Badge color="green">Visible</Badge> : <Badge color="gray">Hidden</Badge>}</Table.Td>
        <Table.Td>
            <Group gap="xs">
                <ActionIcon variant="subtle" color="blue" onClick={() => handleEdit(social)}><IconPencil size="1rem" /></ActionIcon>
                <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(social)}><IconTrash size="1rem" /></ActionIcon>
            </Group>
        </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <SocialModal opened={modalOpened} onClose={closeModal} onSubmit={handleSubmit} social={editingSocial} />
      <Modal opened={deleteModalOpened} onClose={closeDeleteModal} title="Konfirmasi Hapus Link Sosial" centered>
        <Text>Anda yakin ingin menghapus "{socialToDelete?.name}"?</Text>
        <Group justify="flex-end" mt="md">
            <Button variant="default" onClick={closeDeleteModal}>Batal</Button>
            <Button color="red" onClick={confirmDelete}>Hapus</Button>
        </Group>
      </Modal>

      <Group justify="space-between" mb="lg">
        <Title order={2}>Manajemen Link Sosial</Title>
        <Button onClick={handleAdd} leftSection={<IconPlus size={16} />}>Tambah Link</Button>
      </Group>

      <TextInput
        placeholder="Cari berdasarkan nama atau platform..."
        leftSection={<IconSearch size={16} />}
        value={search}
        onChange={(event) => setSearch(event.currentTarget.value)}
        mb="md"
      />

      <Paper withBorder shadow="sm" radius="md" p="0">
        <Box pos="relative" style={{ minHeight: 150 }}>
            <LoadingOverlay visible={loading} />
            <Table striped highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                    <Table.Tr>
                        <Table.Th>Logo</Table.Th>
                        <Table.Th>Nama</Table.Th>
                        <Table.Th>Platform</Table.Th>
                        <Table.Th>URL</Table.Th>
                        <Table.Th>Visibilitas</Table.Th>
                        <Table.Th>Aksi</Table.Th>
                    </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                    {!loading && rows.length > 0 ? rows : null}
                    {!loading && rows.length === 0 && (
                        <Table.Tr>
                            <Table.Td colSpan={6}>
                                <Center p="xl">
                                    <Text c="dimmed">
                                        {debouncedSearch ? `Tidak ada link yang cocok dengan "${debouncedSearch}"` : "Belum ada link sosial."}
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