// --- Customer Detail Page (Refined Layout) ---
// This version uses separate Paper components for Account, Company,
// and Personal information for a cleaner and more organized UI.

import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
    Title, Paper, Loader, Center, Text, Group, Badge, SimpleGrid, 
    Button, Anchor, Image, Modal, TextInput, Avatar, Tabs, Textarea, Table,
    ActionIcon
} from '@mantine/core';
import { 
    IconFile, IconArrowLeft, IconEdit, IconUser, IconBuilding, IconMail, 
    IconPhone, IconUsers, IconDownload, IconId, IconBuildingSkyscraper, IconClipboardList, IconEye 
} from '@tabler/icons-react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import { useDisclosure } from '@mantine/hooks';
import { useForm } from '@mantine/form';

// --- Reusable Helper Components (No Changes Needed Here) ---
const DetailItem = ({ icon: Icon, label, value }) => (
    <div>
        <Group gap="xs" wrap="nowrap">
            {Icon && <Icon size={14} style={{ flexShrink: 0 }} />}
            <Text size="xs" c="dimmed" tt="uppercase">{label}</Text>
        </Group>
        <Text fw={500} mt={2}>{value || '-'}</Text>
    </div>
);

const FileLink = ({ url, path, label }) => {
    if (!url) return <DetailItem icon={IconFile} label={label} value="-" />;
    const [previewOpened, { open: openPreview, close: closePreview }] = useDisclosure(false);
    const isImage = /\.(jpg|jpeg|png|webp)$/i.test(url);
    const handlePreview = () => isImage ? openPreview() : window.open(url, '_blank', 'noopener,noreferrer');
    const handleDownload = () => {
        if (!path) { toast.error('File path not available for download.'); return; }
        const toastId = toast.loading('Mempersiapkan download...');
        apiClient.get('/admin/files/download', { params: { path: path }, responseType: 'blob' })
        .then(response => {
            const href = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = href;
            link.setAttribute('download', path.split('/').pop());
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(href);
            toast.success('Download dimulai!', { id: toastId });
        })
        .catch(() => toast.error('Gagal men-download file.', { id: toastId }));
    };
    return (
        <>
            <Modal opened={previewOpened} onClose={closePreview} title={label} centered size="xl">
                <Image src={url} radius="md" alt={`Preview for ${label}`} />
            </Modal>
            <div>
                <Text size="xs" c="dimmed" tt="uppercase">{label}</Text>
                <Group gap="sm">
                    <Anchor component="button" type="button" onClick={handlePreview} fz="sm">
                        <Group gap="xs"><IconFile size={16} /><span>Lihat File</span></Group>
                    </Anchor>
                    <Button onClick={handleDownload} size="compact-xs" variant="light" leftSection={<IconDownload size={14} />}>Download</Button>
                </Group>
            </div>
        </>
    );
};

// --- Main Page Component ---
export default function CustomerDetail() {
  const { customerUsername } = useParams();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const form = useForm({ initialValues: { marketing_name: '' } });

  const fetchCustomer = () => {
    setLoading(true);
    apiClient.get(`/admin/customers/${customerUsername}`)
      .then(res => {
        setCustomer(res.data.data);
        form.setValues({ marketing_name: res.data.data.marketing_name || '' });
      })
      .catch(() => toast.error('Gagal memuat detail customer.'))
      .finally(() => setLoading(false));
  };
  useEffect(() => { fetchCustomer(); }, [customerUsername]);
  
  const handleUpdate = async (values) => {
    const promise = apiClient.put(`/admin/customers/${customerUsername}`, values);
    toast.promise(promise, {
        loading: 'Menyimpan perubahan...',
        success: (res) => {
            setCustomer(res.data.customer);
            setIsEditing(false);
            return 'Data berhasil diperbarui!';
        },
        error: (err) => err.response?.data?.message || 'Gagal memperbarui data.'
    });
  };
  
  if (loading) return <Center><Loader /></Center>;
  if (!customer) return <Center><Text c="red">Customer tidak ditemukan.</Text></Center>;
  
  const quotationRows = customer.quotations?.map((quote) => (
    <Table.Tr key={quote.id}>
      <Table.Td>#{quote.id}</Table.Td>
      <Table.Td><Badge color={quote.status === 'done' ? 'green' : 'yellow'}>{quote.status}</Badge></Table.Td>
      <Table.Td>{quote.total_items} item</Table.Td>
      <Table.Td>{quote.date}</Table.Td>
      <Table.Td>
        <ActionIcon component={Link} to={`/quotations/${customer.customer_username}/${quote.id}`} variant="subtle" color="blue" title="Lihat Detail">
          <IconEye size="1rem" />
        </ActionIcon>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <>
      <Button component={Link} to="/customers" variant="subtle" leftSection={<IconArrowLeft size={16} />} mb="md" px={0}>
        Kembali ke Daftar Customer
      </Button>
      
      <Paper withBorder p="lg" radius="md" mb="xl">
        <Group>
            <Avatar size="lg" radius="xl" color="indigo">{customer.customer_name?.charAt(0).toUpperCase() || '?'}</Avatar>
            <div><Title order={3}>{customer.customer_name || 'Nama Tidak Ditemukan'}</Title><Text c="dimmed" size="sm">{customer.email || '-'}</Text></div>
            <Badge color={customer.is_verified ? 'green' : 'yellow'} variant="light" ml="auto">{customer.is_verified ? 'Terverifikasi' : 'Pending'}</Badge>
        </Group>
      </Paper>
      
      <Tabs defaultValue="profile">
        <Tabs.List>
          <Tabs.Tab value="profile" leftSection={<IconUser size={16}/>}>Profil & Kontak</Tabs.Tab>
          <Tabs.Tab value="documents" leftSection={<IconFile size={16}/>}>Dokumen</Tabs.Tab>
          <Tabs.Tab value="quotations" leftSection={<IconClipboardList size={16}/>}>Riwayat Penawaran</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="profile" pt="lg">
            {/* --- CARD 1: ACCOUNT & MARKETING INFO --- */}
            <Paper withBorder p="xl" radius="md">
                <Title order={4} mb="lg">Informasi Akun</Title>
                <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
                    <DetailItem icon={IconUser} label="Username" value={customer.customer_username} />
                    <DetailItem icon={IconPhone} label="Telepon" value={customer.customer_phone} />
                    <DetailItem icon={IconUsers} label="Role" value={customer.customer_role} />
                    <DetailItem label="Tanggal Daftar" value={customer.registered_at} />
                </SimpleGrid>
                <Textarea label="Alamat" value={customer.customer_address || '-'} readOnly mt="lg"/>
                <Group justify="space-between" align="flex-end" mt="lg" pt="lg" style={{ borderTop: '1px solid var(--mantine-color-dark-4)' }}>
                    {isEditing ? (
                        <form onSubmit={form.onSubmit(handleUpdate)} style={{ flexGrow: 1 }}>
                            <TextInput label="Nama Marketing" {...form.getInputProps('marketing_name')} />
                            <Group mt="sm">
                                <Button type="submit">Simpan</Button>
                                <Button variant="default" onClick={() => setIsEditing(false)}>Batal</Button>
                            </Group>
                        </form>
                    ) : (
                        <>
                            <DetailItem label="Nama Marketing" value={customer.marketing_name} />
                            <Button variant="light" size="xs" onClick={() => setIsEditing(true)} leftSection={<IconEdit size={14}/>}>Edit</Button>
                        </>
                    )}
                </Group>
            </Paper>

            {/* --- CARD 2 (CONDITIONAL): COMPANY/PERSONAL INFO --- */}
            {/* This card is now separate and has a top margin (mt="xl") for spacing */}
            {customer.customer_role === 'company' && customer.company_details && (
                <Paper withBorder p="xl" radius="md" mt="xl">
                    <Title order={4} mb="lg">Informasi Perusahaan</Title>
                    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
                        <DetailItem icon={IconBuildingSkyscraper} label="Nama Perusahaan" value={customer.company_details.name} />
                        <DetailItem icon={IconUser} label="Jabatan" value={customer.company_details.role} />
                        <DetailItem icon={IconId} label="Nomor NPWP" value={customer.company_details.npwp_id} />
                        <DetailItem icon={IconPhone} label="Telepon Perusahaan" value={customer.company_details.phone} />
                    </SimpleGrid>
                </Paper>
            )}
        </Tabs.Panel>
        
        <Tabs.Panel value="documents" pt="lg">
          {customer.customer_role === 'company' && (
            <Paper withBorder p="xl" radius="md">
                <Title order={4} mb="md">Dokumen Perusahaan</Title>
                <SimpleGrid cols={{ base: 1, sm: 2 }}>
                    <FileLink url={customer.company_details?.npwp_file_url} path={customer.company_details?.npwp_file_path} label="File NPWP" />
                    <FileLink url={customer.company_details?.skt_file_url} path={customer.company_details?.skt_file_path} label="File SKT" />
                </SimpleGrid>
            </Paper>
          )}
          {customer.customer_role === 'personal' && (
            <Paper withBorder p="xl" radius="md">
                <Title order={4} mb="md">Dokumen Personal</Title>
                <FileLink url={customer.personal_details?.ktp_file_url} path={customer.personal_details?.ktp_file_path} label="File KTP" />
            </Paper>
          )}
          {(!customer.company_details?.npwp_file_url && !customer.company_details?.skt_file_url && !customer.personal_details?.ktp_file_url) && (
             <Paper withBorder p="xl" radius="md">
                <Center><Text c="dimmed">Customer ini belum mengupload dokumen.</Text></Center>
             </Paper>
          )}
        </Tabs.Panel>
        
        <Tabs.Panel value="quotations" pt="lg">
            <Paper withBorder p="0" radius="md">
                <Table>
                    <Table.Thead>
                        <Table.Tr>
                            <Table.Th>ID Penawaran</Table.Th>
                            <Table.Th>Status</Table.Th>
                            <Table.Th>Jumlah Item</Table.Th>
                            <Table.Th>Tanggal</Table.Th>
                            <Table.Th>Aksi</Table.Th>
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                        {quotationRows && quotationRows.length > 0 ? quotationRows : (
                             <Table.Tr><Table.Td colSpan={5}><Center p="lg"><Text c="dimmed">Customer ini belum memiliki riwayat penawaran.</Text></Center></Table.Td></Table.Tr>
                        )}
                    </Table.Tbody>
                </Table>
            </Paper>
        </Tabs.Panel>
      </Tabs>
    </>
  );
}