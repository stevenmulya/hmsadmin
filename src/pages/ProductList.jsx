import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import { Table, Title, Badge, ActionIcon, Group, Center, Paper, Text, Button, Modal, Image, TextInput, Box, LoadingOverlay } from '@mantine/core';
import { IconPencil, IconTrash, IconPlus, IconSearch, IconDownload } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { useDisclosure, useDebouncedValue } from '@mantine/hooks';

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 500);

  const fetchProducts = () => {
    setLoading(true);
    apiClient.get('/admin/products', { params: { search: debouncedSearch } })
      .then(response => {
        setProducts(response.data.data);
      })
      .catch(() => toast.error("Gagal memuat data produk."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, [debouncedSearch]);

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    openDeleteModal();
  };

  const confirmDelete = () => {
    if (!productToDelete) return;
    const promise = apiClient.delete(`/admin/products/${productToDelete.slug}`);
    toast.promise(promise, {
      loading: 'Menghapus produk...',
      success: () => {
        closeDeleteModal();
        fetchProducts();
        return 'Produk berhasil dihapus!';
      },
      error: 'Gagal menghapus produk.',
    });
  };

  const handleDownloadCsv = () => {
    setDownloading(true);
    const toastId = toast.loading('Mempersiapkan file CSV detail...');
    apiClient.get('/admin/products/export-csv', {
      responseType: 'blob',
    })
    .then(response => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'products_detailed.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Download CSV berhasil!', { id: toastId });
    })
    .catch(() => toast.error('Gagal men-download file CSV.', { id: toastId }))
    .finally(() => setDownloading(false));
  };

  const rows = products.map((product) => (
    <Table.Tr key={product.id}>
      <Table.Td><Image src={product.product_mainimage_url} h={50} w={50} radius="sm" fallbackSrc="https://via.placeholder.com/80?text=No+Image" /></Table.Td>
      <Table.Td>{product.product_name}</Table.Td>
      <Table.Td>{product.product_code}</Table.Td>
      <Table.Td>Rp {Number(product.product_price).toLocaleString('id-ID')}</Table.Td>
      <Table.Td>{product.product_visibility ? <Badge color="green">Visible</Badge> : <Badge color="gray">Hidden</Badge>}</Table.Td>
      <Table.Td>
        <Group gap="xs">
          {/* --- SYNCHRONIZED STYLE --- */}
          <ActionIcon component={Link} to={`/products/edit/${product.slug}`} variant="subtle" color="blue" title="Edit Produk">
            <IconPencil size="1rem" />
          </ActionIcon>
          <ActionIcon onClick={() => handleDeleteClick(product)} variant="subtle" color="red" title="Hapus Produk">
            <IconTrash size="1rem" />
          </ActionIcon>
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <Modal opened={deleteModalOpened} onClose={closeDeleteModal} title="Konfirmasi Hapus Produk" centered>
        <Text>Anda yakin ingin menghapus produk "{productToDelete?.product_name}"?</Text>
        <Group justify="flex-end" mt="md"><Button variant="default" onClick={closeDeleteModal}>Batal</Button><Button color="red" onClick={confirmDelete}>Hapus</Button></Group>
      </Modal>
      <Group justify="space-between" mb="lg">
        <Title order={2}>Manajemen Produk</Title>
        <Group>
          <Button onClick={handleDownloadCsv} loading={downloading} leftSection={<IconDownload size={16} />} variant="light">
            Download CSV
          </Button>
          <Button component={Link} to="/products/create" leftSection={<IconPlus size={16} />}>
            Tambah Produk
          </Button>
        </Group>
      </Group>
      <TextInput placeholder="Cari berdasarkan nama atau kode produk..." leftSection={<IconSearch size={16} />} value={search} onChange={(event) => setSearch(event.currentTarget.value)} mb="md" />
      <Paper withBorder shadow="sm" radius="md" p="0">
        <Box pos="relative" style={{ minHeight: 200 }}>
          <LoadingOverlay visible={loading} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} />
          <Table striped highlightOnHover verticalSpacing="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Gambar</Table.Th>
                <Table.Th>Nama Produk</Table.Th>
                <Table.Th>Kode</Table.Th>
                <Table.Th>Harga</Table.Th>
                <Table.Th>Visibilitas</Table.Th>
                <Table.Th>Aksi</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {!loading && rows.length > 0 ? rows : null}
              {!loading && rows.length === 0 && (
                <Table.Tr><Table.Td colSpan={6}><Center p="lg"><Text c="dimmed">{debouncedSearch ? `Tidak ada produk yang cocok` : "Belum ada data produk."}</Text></Center></Table.Td></Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </Box>
      </Paper>
    </>
  );
}