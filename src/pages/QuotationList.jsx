import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import { Table, Title, Badge, ActionIcon, Group, Center, Paper, Text, TextInput, Box, LoadingOverlay, Button, UnstyledButton } from '@mantine/core';
import { IconEye, IconSearch, IconDownload, IconTrash, IconChevronUp, IconChevronDown } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { useDebouncedValue } from '@mantine/hooks';

export default function QuotationList() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 500);
  const [sortOrder, setSortOrder] = useState('desc');

  const fetchQuotations = () => {
    setLoading(true);
    apiClient.get('/admin/quotations', { params: { search: debouncedSearch } })
      .then(response => {
        let data = response.data.data;
        data.sort((a, b) => {
          const dateA = new Date(`${a.date} ${a.hour || '00:00'}`);
          const dateB = new Date(`${b.date} ${b.hour || '00:00'}`);
          return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
        });
        setQuotations(data);
      })
      .catch(() => toast.error("Gagal memuat data permintaan."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchQuotations();
  }, [debouncedSearch, sortOrder]);

  const handleDownloadList = () => {
    setDownloading(true);
    const toastId = toast.loading('Mempersiapkan file CSV...');
    apiClient.get('/admin/quotations/export-csv/list', { 
      responseType: 'blob'
    })
    .then(response => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'daftar_penawaran.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Download berhasil!', { id: toastId });
    })
    .catch(() => toast.error('Gagal men-download file.', { id: toastId }))
    .finally(() => setDownloading(false));
  };

  const handleDelete = (quotationId) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus penawaran ini?")) return;

    const promise = apiClient.delete(`/admin/quotations/${quotationId}`);

    toast.promise(promise, {
      loading: 'Menghapus penawaran...',
      success: () => {
        fetchQuotations();
        return 'Penawaran berhasil dihapus!';
      },
      error: (err) => err.response?.data?.message || 'Gagal menghapus penawaran.',
    });
  };

  const toggleSort = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  };

  const rows = quotations.map((quote) => (
    <Table.Tr key={quote.id} bg={!quote.is_seen_by_admin ? 'rgba(37, 89, 153, 0.1)' : undefined}>
      <Table.Td>#{quote.id}</Table.Td>
      <Table.Td>
        <Box>
          <Text size="sm" fw={500}>{quote.customer?.customer_name}</Text>
          <Text size="xs" c="dimmed">{quote.customer?.customer_phone || '-'}</Text>
        </Box>
      </Table.Td>
      <Table.Td><Badge color={quote.status === 'done' ? 'green' : 'yellow'}>{quote.status}</Badge></Table.Td>
      <Table.Td>{quote.total_items} item</Table.Td>
      <Table.Td>{quote.date}</Table.Td>
      <Table.Td>
        <Group gap="xs">
          <ActionIcon component={Link} to={`/quotations/${quote.customer?.customer_username}/${quote.id}`} variant="subtle" color="blue" title="Lihat Detail">
            <IconEye size="1rem" />
          </ActionIcon>
          <ActionIcon variant="subtle" color="red" title="Hapus Penawaran" onClick={() => handleDelete(quote.id)}>
            <IconTrash size="1rem" />
          </ActionIcon>
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <Group justify="space-between" mb="lg">
        <Title order={2}>Permintaan Penawaran</Title>
        <Button onClick={handleDownloadList} loading={downloading} leftSection={<IconDownload size={16} />}>
          Download CSV
        </Button>
      </Group>
      
      <TextInput 
        placeholder="Cari berdasarkan ID, nama, atau nomor telepon..." 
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
                <Table.Th>ID</Table.Th>
                <Table.Th>Customer & Telp</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Jumlah Item</Table.Th>
                <Table.Th>
                  <UnstyledButton onClick={toggleSort} style={{ fontWeight: 700, fontSize: 14 }}>
                    <Group gap="xs">
                      <Text size="sm" fw={700}>Tanggal</Text>
                      {sortOrder === 'asc' ? <IconChevronUp size={14} /> : <IconChevronDown size={14} />}
                    </Group>
                  </UnstyledButton>
                </Table.Th>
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
                        {debouncedSearch ? `Tidak ada penawaran yang cocok dengan "${debouncedSearch}"` : "Belum ada permintaan penawaran."}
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