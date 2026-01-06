import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Title, Paper, Loader, Center, TextInput, Button, Group, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';

export default function CustomerEdit() {
  const { customerId } = useParams(); // Get the ID from the URL (e.g., '1')
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const form = useForm({
    initialValues: {
      customer_name: '',
      marketing_name: '',
      // Add other fields admin can edit here
    },
  });

  // Fetch customer data when the page loads
  useEffect(() => {
    apiClient.get(`/admin/customers/${customerId}`)
      .then(res => {
        const customerData = res.data.data;
        setCustomer(customerData);
        // Populate the form with the fetched data
        form.setValues({
            customer_name: customerData.customer_name || '',
            marketing_name: customerData.marketing_name || '',
        });
      })
      .catch(() => setError('Gagal memuat data customer.'))
      .finally(() => setLoading(false));
  }, [customerId]);

  // Handle form submission to update data
  const handleSubmit = async (values) => {
    const promise = apiClient.put(`/admin/customers/${customerId}`, values);
    toast.promise(promise, {
        loading: 'Menyimpan perubahan...',
        success: () => {
            navigate('/customers'); // Redirect back to the list on success
            return 'Data customer berhasil diperbarui!';
        },
        error: (err) => err.response?.data?.message || 'Gagal memperbarui data.'
    });
  };

  if (loading) return <Center><Loader /></Center>;
  if (error) return <Center><Text color="red">{error}</Text></Center>;

  return (
    <>
      <Title order={2} mb="lg">Edit Customer: {customer?.customer_name}</Title>
      <Paper withBorder p="md" shadow="sm" radius="md">
        <form onSubmit={form.onSubmit(handleSubmit)}>
            <TextInput label="Nama Customer" {...form.getInputProps('customer_name')} />
            <TextInput label="Nama Marketing" mt="md" {...form.getInputProps('marketing_name')} placeholder="Isi oleh admin" />
            
            {/* You can add more fields for the admin to edit here */}

            <Group justify="flex-end" mt="xl">
                <Button variant="default" onClick={() => navigate('/customers')}>Batal</Button>
                <Button type="submit">Simpan Perubahan</Button>
            </Group>
        </form>
      </Paper>
    </>
  );
}