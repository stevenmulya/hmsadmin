// --- Quotation Detail Page (Professional UI/UX Version) ---
// This component displays a complete, detailed view of a single quotation request.
// The layout has been refactored into smaller, logical components for clarity,
// maintainability, and a superior user experience.

import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
    Title, Paper, Loader, Center, Text, Group, Badge, SimpleGrid, 
    Button, Table, SegmentedControl, Avatar, Box
} from '@mantine/core';
import { IconArrowLeft, IconUserCircle, IconDownload, IconFileText } from '@tabler/icons-react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';

// --- Reusable Helper Components for this Page ---

/**
 * Renders the main header of the page, including the title and action buttons.
 */
const QuotationHeader = ({ quote, onStatusChange, onDownload, isDownloading }) => (
    <Group justify="space-between" mb="lg">
        <Title order={2}>Detail Penawaran #{quote.id}</Title>
        <Group>
            <SegmentedControl
                value={quote.status}
                onChange={onStatusChange}
                data={[
                    { label: 'On Progress', value: 'on progress' },
                    { label: 'Done', value: 'done' },
                ]}
                color={quote.status === 'done' ? 'green' : 'yellow'}
            />
            <Button onClick={onDownload} loading={isDownloading} leftSection={<IconDownload size={16} />}>
                Cetak Quotation
            </Button>
        </Group>
    </Group>
);

/**
 * Renders a preview card with the customer's information.
 */
const CustomerPreview = ({ customer }) => (
    <Paper withBorder p="md" radius="md" mb="lg">
        <Group justify="space-between">
            <div>
                <Text size="xs" c="dimmed" tt="uppercase">Customer</Text>
                <Group mt={4}>
                    <Avatar size="md" radius="xl" color="indigo">
                        {customer.customer_name.charAt(0).toUpperCase()}
                    </Avatar>
                    <div>
                        <Text fw={500}>{customer.customer_name}</Text>
                        <Text size="sm" c="dimmed">{customer.email}</Text>
                    </div>
                </Group>
            </div>
            <Button 
                component={Link} 
                to={`/customers/${customer.customer_username}`}
                variant="light" 
                leftSection={<IconUserCircle size={16} />}
            >
                Lihat Detail Customer
            </Button>
        </Group>
    </Paper>
);

/**
 * Renders a card for the customer's notes.
 */
const NotesSection = ({ notes }) => (
    <Paper withBorder p="md" radius="md">
        <Title order={4} mb="sm">Catatan dari Customer</Title>
        <Text c="dimmed">{notes || 'Tidak ada catatan.'}</Text>
    </Paper>
);

/**
 * Renders the table of items requested in the quotation.
 */
const ItemsTable = ({ items }) => {
    const rows = items.map(item => (
        <Table.Tr key={item.id}>
            <Table.Td>{item.product?.product_name || 'Produk Dihapus'}</Table.Td>
            <Table.Td>{item.product?.product_code || '-'}</Table.Td>
            <Table.Td>{item.quantity}</Table.Td>
            <Table.Td>Rp {Number(item.price_at_time_of_quotation).toLocaleString('id-ID')}</Table.Td>
        </Table.Tr>
    ));

    return (
        <Box>
            <Title order={3} mb="sm">Item yang Diminta</Title>
            <Paper withBorder p="0" radius="md">
                <Table striped highlightOnHover verticalSpacing="sm">
                    <Table.Thead>
                        <Table.Tr>
                            <Table.Th>Produk</Table.Th>
                            <Table.Th>Kode</Table.Th>
                            <Table.Th>Jumlah</Table.Th>
                            <Table.Th>Harga Saat Dipesan</Table.Th>
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                        {rows.length > 0 ? rows : (
                            <Table.Tr>
                                <Table.Td colSpan={4}>
                                    <Center p="lg"><Text c="dimmed">Tidak ada item dalam penawaran ini.</Text></Center>
                                </Table.Td>
                            </Table.Tr>
                        )}
                    </Table.Tbody>
                </Table>
            </Paper>
        </Box>
    );
};


// --- Main Page Component ---

export default function QuotationDetail() {
  const { customerUsername, quotationId } = useParams();
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const fetchQuote = () => {
    setLoading(true);
    apiClient.get(`/admin/quotations/${customerUsername}/${quotationId}`)
      .then(res => setQuote(res.data.data))
      .catch(() => toast.error('Gagal memuat detail permintaan.'))
      .finally(() => setLoading(false));
  };
  
  useEffect(() => { fetchQuote(); }, [customerUsername, quotationId]);

  const handleStatusChange = (newStatus) => {
    const promise = apiClient.put(`/admin/quotations/${quote.id}`, { status: newStatus });
    toast.promise(promise, {
      loading: 'Mengubah status...',
      success: (res) => {
        setQuote(res.data.data);
        return 'Status berhasil diperbarui!';
      },
      error: 'Gagal memperbarui status.',
    });
  };

  const handleDownloadDetail = () => {
    setDownloading(true);
    const toastId = toast.loading('Mempersiapkan file...');
    apiClient.get(`/admin/quotations/export-csv/detail/${quote.id}`, { responseType: 'blob' })
    .then(response => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `quotation_${quote.id}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Download berhasil!', { id: toastId });
    })
    .catch(() => toast.error('Gagal men-download file.', { id: toastId }))
    .finally(() => setDownloading(false));
  };
  
  if (loading) return <Center><Loader /></Center>;
  if (!quote) return <Center><Text c="red">Permintaan tidak ditemukan.</Text></Center>;

  return (
    <>
      <Button 
        component={Link} 
        to="/quotations" 
        variant="subtle" 
        leftSection={<IconArrowLeft size={16} />} 
        mb="md" 
        px={0}
      >
        Kembali ke Daftar Permintaan
      </Button>
      
      <QuotationHeader 
        quote={quote} 
        onStatusChange={handleStatusChange}
        onDownload={handleDownloadDetail}
        isDownloading={downloading}
      />
      
      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
        {/* Left Column */}
        <Box>
          <CustomerPreview customer={quote.customer} />
          <NotesSection notes={quote.notes} />
        </Box>

        {/* Right Column */}
        <Box>
          <ItemsTable items={quote.items} />
        </Box>
      </SimpleGrid>
    </>
  );
}