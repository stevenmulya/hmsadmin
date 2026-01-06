import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import { Table, Title, Badge, ActionIcon, Group, Center, Paper, Text, TextInput, Box, LoadingOverlay, Button } from '@mantine/core';
import { IconEye, IconSearch, IconDownload, IconTrash } from '@tabler/icons-react'; // <-- THE FIX IS HERE
import { Link } from 'react-router-dom';
import { useDebouncedValue } from '@mantine/hooks';

export default function QuotationList() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 500);

  useEffect(() => {
    setLoading(true);
    apiClient.get('/admin/quotations', { params: { search: debouncedSearch } })
      .then(response => {
        setQuotations(response.data.data);
      })
      .catch(() => toast.error("Gagal memuat data permintaan."))
      .finally(() => setLoading(false));
  }, [debouncedSearch]);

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

  const rows = quotations.map((quote) => (
    <Table.Tr key={quote.id} bg={!quote.is_seen_by_admin ? 'rgba(37, 89, 153, 0.1)' : undefined}>
      <Table.Td>#{quote.id}</Table.Td>
      <Table.Td>{quote.customer?.customer_name}</Table.Td>
      <Table.Td><Badge color={quote.status === 'done' ? 'green' : 'yellow'}>{quote.status}</Badge></Table.Td>
      <Table.Td>{quote.total_items} item</Table.Td>
      <Table.Td>{quote.date} @ {quote.hour}</Table.Td>
      <Table.Td>
        <Group gap="xs">
            <ActionIcon component={Link} to={`/quotations/${quote.customer?.customer_username}/${quote.id}`} variant="subtle" color="blue" title="Lihat Detail">
                <IconEye size="1rem" />
            </ActionIcon>
            <ActionIcon variant="subtle" color="red" title="Hapus Penawaran">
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
      
      <TextInput placeholder="Cari berdasarkan ID, nama, atau username customer..." leftSection={<IconSearch size={16} />} value={search} onChange={(event) => setSearch(event.currentTarget.value)} mb="md" />

      <Paper withBorder shadow="sm" radius="md" p="0">
        <Box pos="relative" style={{ minHeight: 200 }}>
          <LoadingOverlay visible={loading} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} />
          <Table striped highlightOnHover verticalSpacing="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>ID</Table.Th>
                <Table.Th>Customer</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Jumlah Item</Table.Th>
                <Table.Th>Tanggal</Table.Th>
                <Table.Th>Aksi</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {!loading && rows.length > 0 ? rows : null}
              {!loading && rows.length === 0 && (
                <Table.Tr><Table.Td colSpan={6}><Center p="lg"><Text c="dimmed">{debouncedSearch ? `Tidak ada penawaran yang cocok dengan "${debouncedSearch}"` : "Belum ada permintaan penawaran."}</Text></Center></Table.Td></Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </Box>
      </Paper>
    </>
  );
}