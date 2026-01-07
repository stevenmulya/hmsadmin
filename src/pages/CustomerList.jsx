import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import { Table, Title, Badge, ActionIcon, Group, Center, Paper, Text, Button, TextInput, Box, LoadingOverlay } from '@mantine/core';
import { IconEye, IconTrash, IconDownload, IconSearch } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { useDebouncedValue } from '@mantine/hooks';

export default function CustomerList() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 500);

  const fetchCustomers = () => {
    setLoading(true);
    apiClient.get('/admin/customers', { params: { search: debouncedSearch } })
      .then(response => {
        const data = response.data.data;
        setCustomers(Array.isArray(data) ? data : []);
      })
      .catch(() => toast.error("Gagal memuat data customer."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCustomers();
  }, [debouncedSearch]);

  const handleDownloadCsv = () => {
    setDownloading(true);
    const toastId = toast.loading('Mempersiapkan file CSV...');
    apiClient.get('/admin/download/export-csv/customers', {
      responseType: 'blob',
    })
    .then(response => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `customers_${new Date().getTime()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Download CSV berhasil!', { id: toastId });
    })
    .catch(() => {
      toast.error('Gagal men-download file CSV.', { id: toastId });
    })
    .finally(() => setDownloading(false));
  };

  const handleDelete = (id) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus customer ini?")) return;

    const promise = apiClient.delete(`/admin/customers/${id}`);

    toast.promise(promise, {
      loading: 'Menghapus customer...',
      success: () => {
        fetchCustomers();
        return 'Customer berhasil dihapus!';
      },
      error: (err) => err.response?.data?.message || 'Gagal menghapus customer.',
    });
  };
  
  const rows = customers.map((customer) => (
    <Table.Tr key={customer.id}>
      <Table.Td>{String(customer.customer_name || '')}</Table.Td>
      <Table.Td>{String(customer.customer_username || '')}</Table.Td>
      <Table.Td>{String(customer.customer_phone || '')}</Table.Td>
      <Table.Td>{String(customer.email || '')}</Table.Td>
      <Table.Td>
        {customer.is_verified ? <Badge color="green">Terverifikasi</Badge> : <Badge color="yellow">Pending</Badge>}
      </Table.Td>
      <Table.Td>
        <Group gap="xs">
          <ActionIcon component={Link} to={`/customers/${customer.customer_username}`} variant="subtle" color="blue" title="View Details">
            <IconEye size="1rem" />
          </ActionIcon>
          <ActionIcon variant="subtle" color="red" title="Delete Customer" onClick={() => handleDelete(customer.id)}>
            <IconTrash size="1rem" />
          </ActionIcon>
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <Group justify="space-between" mb="lg">
        <Title order={2}>Manajemen Customer</Title>
        <Button onClick={handleDownloadCsv} loading={downloading} leftSection={<IconDownload size={16} />}>
          Download CSV
        </Button>
      </Group>
      
      <TextInput
        placeholder="Cari berdasarkan nama atau username..."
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
                <Table.Th>Username</Table.Th>
                <Table.Th>No. Telepon</Table.Th>
                <Table.Th>Email</Table.Th>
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
                        {debouncedSearch ? `Tidak ada customer yang cocok dengan "${debouncedSearch}"` : "Belum ada data customer."}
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