// --- Partner Management Page (Professional Table Version) ---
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
import PartnerModal from './PartnerModal';

export default function PartnerList() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpened, { open: openModal, close: closeModal }] = useDisclosure(false);
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [editingPartner, setEditingPartner] = useState(null);
  const [partnerToDelete, setPartnerToDelete] = useState(null);

  // --- Search State Management ---
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 500);

  const fetchPartners = () => {
    setLoading(true);
    apiClient.get('/admin/partners', { params: { search: debouncedSearch } })
      .then(res => setPartners(res.data.data))
      .catch(() => toast.error("Gagal memuat data partner."))
      .finally(() => setLoading(false));
  };
  
  useEffect(() => { fetchPartners(); }, [debouncedSearch]);
  
  const handleAdd = () => { setEditingPartner(null); openModal(); };
  const handleEdit = (partner) => { setEditingPartner(partner); openModal(); };

  const handleSubmit = (values) => {
    const formData = new FormData();
    Object.keys(values).forEach(key => {
        if (key === 'is_visible') {
            formData.append(key, values[key] ? '1' : '0');
        } else if (values[key] !== null) {
            formData.append(key, values[key]);
        }
    });
    
    const isEditing = !!editingPartner;
    if (isEditing) {
        formData.append('_method', 'POST');
    }
    
    const url = isEditing ? `/admin/partners/${editingPartner.id}` : '/admin/partners';
    const promise = apiClient.post(url, formData, { 
      headers: { 'Content-Type': 'multipart/form-data' } 
    });
    
    toast.promise(promise, {
      loading: 'Menyimpan partner...',
      success: () => { fetchPartners(); closeModal(); return 'Partner berhasil disimpan!'; },
      error: 'Gagal menyimpan partner. Periksa kembali isian Anda.',
    });
  };

  const handleDelete = (partner) => {
    setPartnerToDelete(partner);
    openDeleteModal();
  };

  const confirmDelete = () => {
    if (!partnerToDelete) return;
    const promise = apiClient.delete(`/admin/partners/${partnerToDelete.id}`);
    toast.promise(promise, {
      loading: 'Menghapus...',
      success: () => { fetchPartners(); closeDeleteModal(); return 'Partner dihapus!'; },
      error: 'Gagal menghapus.',
    });
  };

  const rows = partners.map((partner) => (
    <Table.Tr key={partner.id}>
        <Table.Td>
            <Image src={partner.logo_url} w={80} h={40} fit="contain" fallbackSrc="https://via.placeholder.com/160x80?text=No+Logo" />
        </Table.Td>
        <Table.Td>{partner.name}</Table.Td>
        <Table.Td>
            <Anchor href={partner.link} target="_blank" size="sm" lineClamp={1}>{partner.link}</Anchor>
        </Table.Td>
        <Table.Td><Badge variant="outline">{partner.type}</Badge></Table.Td>
        <Table.Td>{partner.is_visible ? <Badge color="green">Visible</Badge> : <Badge color="gray">Hidden</Badge>}</Table.Td>
        <Table.Td>
            <Group gap="xs">
                <ActionIcon variant="subtle" color="blue" onClick={() => handleEdit(partner)}><IconPencil size="1rem" /></ActionIcon>
                <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(partner)}><IconTrash size="1rem" /></ActionIcon>
            </Group>
        </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <PartnerModal opened={modalOpened} onClose={closeModal} onSubmit={handleSubmit} partner={editingPartner} />
      <Modal opened={deleteModalOpened} onClose={closeDeleteModal} title="Konfirmasi Hapus Partner" centered>
        <Text>Anda yakin ingin menghapus "{partnerToDelete?.name}"?</Text>
        <Group justify="flex-end" mt="md">
            <Button variant="default" onClick={closeDeleteModal}>Batal</Button>
            <Button color="red" onClick={confirmDelete}>Hapus</Button>
        </Group>
      </Modal>

      <Group justify="space-between" mb="lg">
        <Title order={2}>Manajemen Partner</Title>
        <Button onClick={handleAdd} leftSection={<IconPlus size={16} />}>Tambah Partner</Button>
      </Group>
      
      <TextInput
        placeholder="Cari berdasarkan nama atau tipe partner..."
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
                        <Table.Th>Link</Table.Th>
                        <Table.Th>Tipe</Table.Th>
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
                                        {debouncedSearch ? `Tidak ada partner yang cocok dengan "${debouncedSearch}"` : "Belum ada partner."}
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