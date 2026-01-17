import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import { Table, Title, Badge, ActionIcon, Group, Center, Paper, Text, Button, Modal, Image, TextInput, Box, LoadingOverlay, Menu } from '@mantine/core';
import { IconPencil, IconTrash, IconPlus, IconSearch, IconDownload, IconFilter, IconChevronDown, IconEye, IconEyeOff } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { useDisclosure, useDebouncedValue } from '@mantine/hooks';

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [togglingAll, setTogglingAll] = useState(false);
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 500);

  const fetchCategories = () => {
    apiClient.get('/admin/categories').then(res => setCategories(res.data.data));
  };

  const fetchProducts = () => {
    setLoading(true);
    apiClient.get('/admin/products', { params: { search: debouncedSearch, category: selectedCategory } })
      .then(res => {
        setProducts(res.data.data);
      })
      .catch(() => toast.error("Gagal memuat data."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);
  useEffect(() => { fetchProducts(); }, [debouncedSearch, selectedCategory]);

  const handleToggleAllPrices = (status) => {
    setTogglingAll(true);
    apiClient.patch('/admin/products/toggle-all-prices', { show_price: status })
      .then(() => {
        toast.success(status ? "Semua harga ditampilkan" : "Semua harga disembunyikan");
        fetchProducts();
      })
      .catch(() => toast.error("Gagal memperbarui status global"))
      .finally(() => setTogglingAll(false));
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    openDeleteModal();
  };

  const confirmDelete = () => {
    if (!productToDelete) return;
    const promise = apiClient.delete(`/admin/products/${productToDelete.slug}`);
    toast.promise(promise, {
      loading: 'Menghapus...',
      success: () => { fetchProducts(); closeDeleteModal(); return 'Dihapus!'; },
      error: 'Gagal!',
    });
  };

  const handleDownloadCsv = () => {
    setDownloading(true);
    const toastId = toast.loading('Mempersiapkan file CSV...');
    apiClient.get('/admin/products/export-csv', { responseType: 'blob' })
      .then(response => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `products_${new Date().getTime()}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success('Download berhasil!', { id: toastId });
      })
      .finally(() => setDownloading(false));
  };

  const isAnyPriceShowing = products.length > 0 && products.some(p => Boolean(p.show_price) === true);

  const rows = products.map((product) => (
    <Table.Tr key={product.id}>
      <Table.Td><Image src={product.product_mainimage_url} h={50} w={50} radius="sm" fallbackSrc="https://via.placeholder.com/80" /></Table.Td>
      <Table.Td>{product.product_name}</Table.Td>
      <Table.Td>{product.product_code}</Table.Td>
      <Table.Td>
        <Text size="sm" c={Boolean(product.show_price) ? 'white' : 'dimmed'} td={Boolean(product.show_price) ? 'none' : 'line-through'}>
          Rp {Number(product.product_price).toLocaleString('id-ID')}
        </Text>
      </Table.Td>
      <Table.Td>{product.product_visibility ? <Badge color="green">Visible</Badge> : <Badge color="gray">Hidden</Badge>}</Table.Td>
      <Table.Td>
        <Group gap="xs">
          <ActionIcon component={Link} to={`/products/edit/${product.slug}`} variant="subtle" color="blue"><IconPencil size="1rem" /></ActionIcon>
          <ActionIcon onClick={() => handleDeleteClick(product)} variant="subtle" color="red"><IconTrash size="1rem" /></ActionIcon>
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <Modal opened={deleteModalOpened} onClose={closeDeleteModal} title="Hapus Produk" centered>
        <Text size="sm">Hapus "{productToDelete?.product_name}"?</Text>
        <Group justify="flex-end" mt="md"><Button variant="default" onClick={closeDeleteModal}>Batal</Button><Button color="red" onClick={confirmDelete}>Hapus</Button></Group>
      </Modal>

      <Group justify="space-between" mb="lg">
        <Group align="center" gap="sm">
          <Title order={2}>Manajemen Produk</Title>
          <Badge color={isAnyPriceShowing ? "blue" : "red"} variant="dot">
            {isAnyPriceShowing ? "Harga Tampil" : "Harga Sembunyi"}
          </Badge>
        </Group>
        <Group>
          <Button.Group>
            <Button 
              variant="light" 
              color="blue" 
              onClick={() => handleToggleAllPrices(true)} 
              loading={togglingAll}
              leftSection={<IconEye size={16} />}
            >
              Show Prices
            </Button>
            <Button 
              variant="light" 
              color="red" 
              onClick={() => handleToggleAllPrices(false)} 
              loading={togglingAll}
              leftSection={<IconEyeOff size={16} />}
            >
              Hide Prices
            </Button>
          </Button.Group>

          <Menu shadow="md" width={200}>
            <Menu.Target><Button variant="outline" leftSection={<IconFilter size={16} />} rightSection={<IconChevronDown size={14} />}>{selectedCategory ? categories.find(c => c.id === selectedCategory)?.name : 'Kategori'}</Button></Menu.Target>
            <Menu.Dropdown>
              <Menu.Item onClick={() => setSelectedCategory(null)}>Semua Kategori</Menu.Item>
              {categories.map((cat) => <Menu.Item key={cat.id} onClick={() => setSelectedCategory(cat.id)}>{cat.name}</Menu.Item>)}
            </Menu.Dropdown>
          </Menu>

          <Button onClick={handleDownloadCsv} loading={downloading} leftSection={<IconDownload size={16} />} variant="light">CSV</Button>
          <Button component={Link} to="/products/create" leftSection={<IconPlus size={16} />}>Tambah</Button>
        </Group>
      </Group>

      <TextInput placeholder="Cari produk..." leftSection={<IconSearch size={16} />} value={search} onChange={(event) => setSearch(event.currentTarget.value)} mb="md" />
      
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
            <Table.Tbody>{rows}</Table.Tbody>
          </Table>
        </Box>
      </Paper>
    </>
  );
}