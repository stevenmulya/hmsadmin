import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
    Title, Paper, Loader, Center, Text, Group, Badge, SimpleGrid, 
    Button, Anchor, Image, Modal, TextInput, Avatar, Tabs, Textarea, Table,
    ActionIcon, Box
} from '@mantine/core';
import { 
    IconFile, IconArrowLeft, IconEdit, IconUser, IconMail, 
    IconPhone, IconUsers, IconDownload, IconId, IconBuildingSkyscraper, IconClipboardList, IconEye, IconMapPin, IconTrash 
} from '@tabler/icons-react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import { useDisclosure } from '@mantine/hooks';
import { useForm } from '@mantine/form';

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
        if (!path) { toast.error('Path file tidak tersedia.'); return; }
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
                <Group gap="sm" mt={4}>
                    <Anchor component="button" type="button" onClick={handlePreview} fz="sm">
                        <Group gap="xs"><IconFile size={16} /><span>Lihat</span></Group>
                    </Anchor>
                    <Button onClick={handleDownload} size="compact-xs" variant="light" leftSection={<IconDownload size={14} />}>Download</Button>
                </Group>
            </div>
        </>
    );
};

export default function CustomerDetail() {
  const { customerUsername } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const form = useForm({
    initialValues: {
      customer_name: '',
      customer_phone: '',
      customer_email: '',
      customer_address: '',
      marketing_name: ''
    }
  });

  const fetchCustomer = () => {
    setLoading(true);
    apiClient.get(`/admin/customers/${customerUsername}`)
      .then(res => {
        const data = res.data.data;
        setCustomer(data);
        form.setValues({
          customer_name: data.customer_name || '',
          customer_phone: data.customer_phone || '',
          customer_email: data.email || '',
          customer_address: data.customer_address || '',
          marketing_name: data.marketing_name || ''
        });
      })
      .catch(() => toast.error('Gagal memuat detail customer.'))
      .finally(() => setLoading(false));
  };
  
  useEffect(() => { fetchCustomer(); }, [customerUsername]);
  
  const handleUpdate = async (values) => {
    const payload = {
        ...values,
        customer_phone: String(values.customer_phone).replace(/\D/g, '')
    };

    const promise = apiClient.put(`/admin/customers/${customer.id}`, payload);
    toast.promise(promise, {
        loading: 'Menyimpan perubahan...',
        success: (res) => {
            setCustomer(res.data.customer);
            setIsEditing(false);
            return 'Data customer berhasil diperbarui!';
        },
        error: (err) => err.response?.data?.message || 'Gagal memperbarui data.'
    });
  };

  const handleDelete = () => {
    if (window.confirm(`Hapus permanen customer ${customer.customer_name}? PERINGATAN: Seluruh data penawaran (Quotation) dan berkas dokumen juga akan dihapus selamanya.`)) {
        apiClient.delete(`/admin/customers/${customer.id}`)
            .then(() => {
                toast.success('Customer dan data terkait berhasil dihapus.');
                navigate('/customers');
            })
            .catch((err) => {
                toast.error(err.response?.data?.message || 'Gagal menghapus customer.');
            });
    }
  };
  
  if (loading) return <Center h={400}><Loader /></Center>;
  if (!customer) return <Center h={400}><Text c="red">Customer tidak ditemukan.</Text></Center>;
  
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
      <Group justify="space-between" mb="md">
        <Button component={Link} to="/customers" variant="subtle" leftSection={<IconArrowLeft size={16} />} px={0}>
            Kembali ke Daftar
        </Button>
        <Button color="red" variant="filled" size="xs" leftSection={<IconTrash size={14}/>} onClick={handleDelete}>
            Hapus Permanen
        </Button>
      </Group>
      
      <Paper withBorder p="lg" radius="md" mb="xl">
        <Group justify="space-between">
            <Group>
                <Avatar size="lg" radius="xl" color="indigo">{customer.customer_name?.charAt(0).toUpperCase() || '?'}</Avatar>
                <div>
                    <Title order={3}>{customer.customer_name || 'N/A'}</Title>
                    <Text c="dimmed" size="sm">@{customer.customer_username}</Text>
                </div>
            </Group>
            <Box style={{ textAlign: 'right' }}>
                <Text size="xs" c="dimmed">Customer ID</Text>
                <Text fw={700}>#{customer.id}</Text>
            </Box>
        </Group>
      </Paper>
      
      <Tabs defaultValue="profile">
        <Tabs.List>
          <Tabs.Tab value="profile" leftSection={<IconUser size={16}/>}>Profil</Tabs.Tab>
          <Tabs.Tab value="documents" leftSection={<IconFile size={16}/>}>Dokumen</Tabs.Tab>
          <Tabs.Tab value="quotations" leftSection={<IconClipboardList size={16}/>}>Penawaran</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="profile" pt="lg">
            <Paper withBorder p="xl" radius="md">
                <Group justify="space-between" mb="xl">
                    <Title order={4}>Data Profil</Title>
                    {!isEditing && (
                        <Button variant="light" size="xs" onClick={() => setIsEditing(true)} leftSection={<IconEdit size={14}/>}>
                            Edit
                        </Button>
                    )}
                </Group>

                {isEditing ? (
                    <form onSubmit={form.onSubmit(handleUpdate)}>
                        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
                            <TextInput label="Nama Lengkap" {...form.getInputProps('customer_name')} required />
                            <TextInput label="Nomor Telepon/WA" {...form.getInputProps('customer_phone')} required />
                            <TextInput label="Email" {...form.getInputProps('customer_email')} />
                            <TextInput label="Nama Marketing" {...form.getInputProps('marketing_name')} />
                        </SimpleGrid>
                        <Textarea label="Alamat" mt="md" {...form.getInputProps('customer_address')} minRows={3} />
                        <Group justify="flex-end" mt="xl">
                            <Button variant="default" onClick={() => setIsEditing(false)}>Batal</Button>
                            <Button type="submit" color="indigo">Simpan</Button>
                        </Group>
                    </form>
                ) : (
                    <>
                        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
                            <DetailItem icon={IconUser} label="Nama Lengkap" value={customer.customer_name} />
                            <DetailItem icon={IconPhone} label="Telepon/WA" value={customer.customer_phone} />
                            <DetailItem icon={IconMail} label="Email" value={customer.email} />
                            <DetailItem icon={IconUsers} label="Role" value={customer.customer_role} />
                            <DetailItem icon={IconEdit} label="Marketing" value={customer.marketing_name} />
                            <DetailItem label="Terdaftar" value={customer.registered_at} />
                        </SimpleGrid>
                        <Box mt="lg"><DetailItem icon={IconMapPin} label="Alamat" value={customer.customer_address} /></Box>
                    </>
                )}
            </Paper>

            {customer.customer_role === 'company' && customer.company_details && (
                <Paper withBorder p="xl" radius="md" mt="xl">
                    <Title order={4} mb="lg">Perusahaan</Title>
                    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
                        <DetailItem icon={IconBuildingSkyscraper} label="Nama" value={customer.company_details.name} />
                        <DetailItem icon={IconUser} label="Jabatan" value={customer.company_details.role} />
                        <DetailItem icon={IconId} label="NPWP" value={customer.company_details.npwp_id} />
                        <DetailItem icon={IconPhone} label="Telepon" value={customer.company_details.phone} />
                    </SimpleGrid>
                </Paper>
            )}
        </Tabs.Panel>
        
        <Tabs.Panel value="documents" pt="lg">
            <Paper withBorder p="xl" radius="md">
                <Title order={4} mb="xl">File Berkas</Title>
                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xl">
                    {customer.customer_role === 'company' ? (
                        <>
                            <FileLink url={customer.company_details?.npwp_file_url} path={customer.company_details?.npwp_file_path} label="NPWP" />
                            <FileLink url={customer.company_details?.skt_file_url} path={customer.company_details?.skt_file_path} label="SKT" />
                        </>
                    ) : (
                        <FileLink url={customer.personal_details?.ktp_file_url} path={customer.personal_details?.ktp_file_path} label="KTP" />
                    )}
                </SimpleGrid>
                {(!customer.company_details?.npwp_file_url && !customer.company_details?.skt_file_url && !customer.personal_details?.ktp_file_url) && (
                    <Center p="xl"><Text c="dimmed">Tidak ada file.</Text></Center>
                )}
            </Paper>
        </Tabs.Panel>
        
        <Tabs.Panel value="quotations" pt="lg">
            <Paper withBorder radius="md" p="0" style={{ overflow: 'hidden' }}>
                <Table highlightOnHover verticalSpacing="md">
                    <Table.Thead bg="gray.0">
                        <Table.Tr>
                            <Table.Th>ID</Table.Th>
                            <Table.Th>Status</Table.Th>
                            <Table.Th>Item</Table.Th>
                            <Table.Th>Tanggal</Table.Th>
                            <Table.Th>Aksi</Table.Th>
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                        {quotationRows && quotationRows.length > 0 ? quotationRows : (
                             <Table.Tr><Table.Td colSpan={5}><Center p="lg"><Text c="dimmed">Tidak ada riwayat.</Text></Center></Table.Td></Table.Tr>
                        )}
                    </Table.Tbody>
                </Table>
            </Paper>
        </Tabs.Panel>
      </Tabs>
    </>
  );
}