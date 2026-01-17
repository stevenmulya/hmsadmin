import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Title, Paper, Loader, Center, TextInput, Button, Group, Text, SimpleGrid } from '@mantine/core';
import { useForm } from '@mantine/form';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';

export default function CustomerEdit() {
  const { customerId } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const form = useForm({
    initialValues: {
      customer_name: '',
      customer_phone: '',
      customer_email: '',
      marketing_name: '',
      customer_address: '',
    },
    validate: {
      customer_phone: (value) => (value.length < 10 ? 'Nomor telepon minimal 10 digit' : null),
    }
  });

  useEffect(() => {
    apiClient.get(`/admin/customers/${customerId}`)
      .then(res => {
        const customerData = res.data.data;
        setCustomer(customerData);
        form.setValues({
          customer_name: customerData.customer_name || '',
          customer_phone: customerData.customer_phone || '',
          customer_email: customerData.email || '',
          marketing_name: customerData.marketing_name || '',
          customer_address: customerData.customer_address || '',
        });
      })
      .catch(() => setError('Gagal memuat data customer.'))
      .finally(() => setLoading(false));
  }, [customerId]);

  const handleSubmit = async (values) => {
    const cleanedValues = {
      ...values,
      customer_phone: String(values.customer_phone).replace(/\D/g, '')
    };

    const promise = apiClient.put(`/admin/customers/${customerId}`, cleanedValues);
    
    toast.promise(promise, {
      loading: 'Menyimpan perubahan...',
      success: () => {
        navigate('/customers');
        return 'Data customer berhasil diperbarui!';
      },
      error: (err) => err.response?.data?.message || 'Gagal memperbarui data.'
    });
  };

  if (loading) return <Center h={400}><Loader /></Center>;
  if (error) return <Center h={400}><Text c="red">{error}</Text></Center>;

  return (
    <>
      <Title order={2} mb="lg">Edit Customer: {customer?.customer_name}</Title>
      
      <Paper withBorder p="xl" shadow="sm" radius="md">
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Title order={4} mb="md">Informasi Dasar</Title>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <TextInput 
              label="Nama Lengkap" 
              placeholder="Masukkan nama customer"
              {...form.getInputProps('customer_name')} 
              required 
            />
            <TextInput 
              label="Nomor WhatsApp" 
              placeholder="Contoh: 08123456789"
              {...form.getInputProps('customer_phone')} 
              required 
            />
            <TextInput 
              label="Email" 
              placeholder="customer@email.com"
              {...form.getInputProps('customer_email')} 
            />
            <TextInput 
              label="Nama Marketing (Internal)" 
              placeholder="Nama marketing yang menangani"
              {...form.getInputProps('marketing_name')} 
            />
          </SimpleGrid>

          <TextInput 
            label="Alamat" 
            placeholder="Alamat lengkap customer"
            mt="md" 
            {...form.getInputProps('customer_address')} 
          />

          <Group justify="flex-end" mt="xl">
            <Button variant="default" onClick={() => navigate('/customers')}>Batal</Button>
            <Button type="submit" bg="#023E8A">Simpan Perubahan</Button>
          </Group>
        </form>
      </Paper>
    </>
  );
}