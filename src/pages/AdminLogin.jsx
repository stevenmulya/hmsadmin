import { useState } from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import toast from 'react-hot-toast';
import { TextInput, Button, Paper, Title, Text, Container } from '@mantine/core';

export default function AdminLogin() {
  // 1. Initial state now uses the correct field names
  const [formData, setFormData] = useState({ admin_username: '', admin_password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAdminAuth();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(formData);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size={420} my={40}>
      <Title ta="center">Admin Panel</Title>
      <Text c="dimmed" size="sm" ta="center" mt={5}>
        Selamat datang, silakan login.
      </Text>

      <Paper withBorder shadow="md" p={30} mt={30} radius="md">
        <form onSubmit={handleSubmit}>
          {/* 2. The 'name' attribute for the input is now correct */}
          <TextInput 
            label="Username" 
            name="admin_username" 
            onChange={handleChange} 
            required 
          />
          {/* 3. The 'name' attribute for the password is now correct */}
          <TextInput 
            label="Password" 
            name="admin_password" 
            type="password" 
            mt="md" 
            onChange={handleChange} 
            required 
          />
          <Button type="submit" fullWidth mt="xl" loading={loading}>
            Login
          </Button>
        </form>
      </Paper>
    </Container>
  );
}