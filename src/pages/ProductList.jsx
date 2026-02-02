import { useEffect, useState, useCallback } from 'react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import { 
  Table, Title, Badge, ActionIcon, Group, Paper, Text, Button, 
  Modal, Image, TextInput, LoadingOverlay, Menu, Pagination, 
  Stack, Center, Switch, Loader 
} from '@mantine/core';
import { 
  IconPencil, IconTrash, IconPlus, IconSearch, IconDownload, 
  IconFilter, IconChevronDown, IconEye, IconEyeOff, IconDatabaseOff 
} from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { useDisclosure, useDebouncedValue } from '@mantine/hooks';

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 500);
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [updatingIds, setUpdatingIds] = useState([]);
  
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [productToDelete, setProductToDelete] = useState(null);

  useEffect(() => {
    apiClient.get('/admin/categories').then(res => setCategories(res.data.data));
  }, []);

  const fetchProducts = useCallback(() => {
    setLoading(true);
    apiClient.get('/admin/products', { 
      params: { 
        search: debouncedSearch, 
        category: selectedCategory 
      } 
    })
      .then(res => {
        setProducts(res.data.data);
      })
      .catch(() => toast.error("Gagal memuat data."))
      .finally(() => setLoading(false));
  }, [debouncedSearch, selectedCategory]);

  useEffect(() => {
    setPage(1);
    fetchProducts();
  }, [fetchProducts]);

  const handleToggleSinglePrice = (id, slug, currentStatus) => {
    setUpdatingIds((prev) => [...prev, id]);
    const newStatus = !currentStatus;

    apiClient.patch(`/admin/products/${slug}`, { show_price: newStatus })
      .then(() => {
        setProducts((prevProducts) => 
          prevProducts.map((p) => 
            p.id === id ? { ...p, show_price: newStatus } : p
          )
        );
        toast.success(newStatus ? "Harga ditampilkan" : "Harga disembunyikan");
      })
      .catch((error) => {
        console.error(error);
        toast.error("Gagal mengubah status harga");
      })
      .finally(() => {
        setUpdatingIds((prev) => prev.filter((itemId) => itemId !== id));
      });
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
      success: () => { 
        fetchProducts(); 
        closeDeleteModal(); 
        return 'Dihapus!'; 
      },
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
      .catch(() => toast.error('Gagal download CSV', { id: toastId }))
      .finally(() => setDownloading(false));
  };
  
  const paginatedProducts = products.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const totalPageCount = Math.ceil(products.length / ITEMS_PER_PAGE);

  const rows = paginatedProducts.map((product) => {
    const isUpdating = updatingIds.includes(product.id);
    const isPriceShown = Boolean(product.show_price);

    return (
      <Table.Tr key={product.id}>
        <Table.Td>
          <Image 
            src={product.product_mainimage_url} 
            h={50} w={50} radius="sm" 
            fit="cover"
            fallbackSrc="https://via.placeholder.com/80" 
          />
        </Table.Td>
        <Table.Td>
          <Text fw={500} size="sm">{product.product_name}</Text>
        </Table.Td>
        <Table.Td>
          <Badge variant="light" color="gray">{product.product_code}</Badge>
        </Table.Td>
        <Table.Td>
          <Group gap="sm">
            <Stack gap={0}>
               <Text size="sm" td={isPriceShown ? 'none' : 'line-through'} c={isPriceShown ? 'dark' : 'dimmed'}>
                 Rp {Number(product.product_price).toLocaleString('id-ID')}
               </Text>
            </Stack>
            {isUpdating ? (
              <Loader size="xs" color="blue" />
            ) : (
              <Switch 
                size="md"
                onLabel={<IconEye size={14} />}
                offLabel={<IconEyeOff size={14} />}
                checked={isPriceShown}
                onChange={() => handleToggleSinglePrice(product.id, product.slug, isPriceShown)}
                color="blue"
                style={{ cursor: 'pointer' }}
              />
            )}
          </Group>
        </Table.Td>
        <Table.Td>
          {product.product_visibility 
            ? <Badge color="green" variant="light">Visible</Badge> 
            : <Badge color="gray" variant="light">Hidden</Badge>}
        </Table.Td>
        <Table.Td>
          <Group gap="xs">
            <ActionIcon component={Link} to={`/products/edit/${product.slug}`} variant="subtle" color="blue">
              <IconPencil size="1rem" />
            </ActionIcon>
            <ActionIcon onClick={() => handleDeleteClick(product)} variant="subtle" color="red">
              <IconTrash size="1rem" />
            </ActionIcon>
          </Group>
        </Table.Td>
      </Table.Tr>
    );
  });

  return (
    <>
      <Modal opened={deleteModalOpened} onClose={closeDeleteModal} title="Hapus Produk" centered>
        <Text size="sm">Hapus "{productToDelete?.product_name}"?</Text>
        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={closeDeleteModal}>Batal</Button>
          <Button color="red" onClick={confirmDelete}>Hapus</Button>
        </Group>
      </Modal>

      <Group justify="space-between" mb="lg">
        <Title order={2}>Manajemen Produk</Title>
        <Group>
          <Menu shadow="md" width={200}>
            <Menu.Target>
              <Button variant="outline" leftSection={<IconFilter size={16} />} rightSection={<IconChevronDown size={14} />}>
                {selectedCategory ? categories.find(c => c.id === selectedCategory)?.name : 'Kategori'}
              </Button>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item onClick={() => setSelectedCategory(null)}>Semua Kategori</Menu.Item>
              <Menu.Divider />
              {categories.map((cat) => (
                <Menu.Item key={cat.id} onClick={() => setSelectedCategory(cat.id)}>{cat.name}</Menu.Item>
              ))}
            </Menu.Dropdown>
          </Menu>

          <Button onClick={handleDownloadCsv} loading={downloading} leftSection={<IconDownload size={16} />} variant="light">CSV</Button>
          <Button component={Link} to="/products/create" leftSection={<IconPlus size={16} />}>Tambah</Button>
        </Group>
      </Group>

      <TextInput 
        placeholder="Cari produk..." 
        leftSection={<IconSearch size={16} />} 
        value={search} 
        onChange={(e) => setSearch(e.currentTarget.value)} 
        mb="md" 
      />

      <Paper withBorder shadow="sm" radius="md" p={0} pos="relative">
        <LoadingOverlay visible={loading} zIndex={100} overlayProps={{ radius: "sm", blur: 2 }} />
        
        <Table.ScrollContainer minWidth={800}>
          <Table striped highlightOnHover verticalSpacing="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Gambar</Table.Th>
                <Table.Th>Nama Produk</Table.Th>
                <Table.Th>Kode</Table.Th>
                <Table.Th>Harga & Status</Table.Th>
                <Table.Th>Visibilitas</Table.Th>
                <Table.Th>Aksi</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.length > 0 ? rows : (
                !loading && (
                  <Table.Tr>
                    <Table.Td colSpan={6}>
                      <Center h={150}>
                        <Stack align="center" gap="xs">
                          <IconDatabaseOff size={32} color="gray" />
                          <Text c="dimmed">Data tidak ditemukan</Text>
                        </Stack>
                      </Center>
                    </Table.Td>
                  </Table.Tr>
                )
              )}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
        
        {products.length > 0 && (
          <Group justify="space-between" p="md" style={{ borderTop: '1px solid #eee' }}>
            <Text size="sm" c="dimmed">
              Halaman {page} dari {totalPageCount}
            </Text>
            <Pagination total={totalPageCount} value={page} onChange={setPage} />
          </Group>
        )}
      </Paper>
    </>
  );
}