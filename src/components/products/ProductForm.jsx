// --- Reusable Product Form Component (Final Version with Text-Based Tags) ---
import { useEffect, useState } from 'react';
import { 
    TextInput, Textarea, Button, Group, SimpleGrid, NumberInput, 
    Select, Switch, FileInput, Paper, Text, Image, ActionIcon, FileButton, Box
} from '@mantine/core';
import { useForm } from '@mantine/form';
import apiClient from '../../api/apiClient';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { IconX, IconUpload, IconTrash } from '@tabler/icons-react';

export default function ProductForm({ product }) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const isEditing = !!product;

  const [mainImagePreview, setMainImagePreview] = useState(null);
  const [existingImages, setExistingImages] = useState([]);
  const [removeMainImage, setRemoveMainImage] = useState(false);

  const form = useForm({
    initialValues: {
      product_name: '',
      sub_category_id: '',
      product_code: '',
      product_price: 0,
      product_description: '',
      product_visibility: true,
      product_mainimage: null,
      product_imagelist: [],
      tags: '',
      product_size: '',
      product_weight: 0,
    },
  });
  
  useEffect(() => {
    // --- THE FIX IS HERE: Access the 'data' key from the response ---
    apiClient.get('/admin/categories').then(res => setCategories(res.data.data));
  }, []);

  useEffect(() => {
    if (isEditing && product) {
      form.setValues({
        product_name: product.product_name || '',
        sub_category_id: product.sub_category_id?.toString() || '',
        product_code: product.product_code || '',
        product_price: Number(product.product_price) || 0,
        product_description: product.product_description || '',
        product_visibility: Boolean(product.product_visibility),
        tags: product.tags || '',
        product_size: product.product_size || '',
        product_weight: Number(product.product_weight) || 0,
        product_mainimage: null,
        product_imagelist: [],
      });
      setMainImagePreview(product.product_mainimage_url || null);
      setExistingImages(product.images || []);
    }
  }, [product, isEditing]);

  const handleSubmit = async (values) => {
    setLoading(true);
    const formData = new FormData();
    for (const key in values) {
      if (key === 'product_visibility') {
        formData.append(key, values[key] ? '1' : '0');
      } else if (key === 'product_imagelist') {
        values[key].forEach(file => formData.append('product_imagelist[]', file));
      } else if (values[key] !== null) {
        formData.append(key, values[key]);
      }
    }
    
    if (isEditing) {
      formData.append('_method', 'PUT');
      existingImages.forEach(img => formData.append('existing_imagelist_paths[]', img.path));
      if (removeMainImage) formData.append('remove_main_image', '1');
    }

    const url = isEditing ? `/admin/products/${product.slug}` : '/admin/products';
    const promise = apiClient.post(url, formData);

    toast.promise(promise, {
      loading: 'Menyimpan produk...',
      success: () => { navigate('/products'); return 'Produk berhasil disimpan!'; },
      error: (err) => {
        if (err.response?.status === 422) form.setErrors(err.response.data.errors);
        return err.response?.data?.message || 'Gagal menyimpan produk.';
      },
    }).finally(() => setLoading(false));
  };

  return (
    <Paper withBorder shadow="sm" radius="md" p="md">
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <TextInput label="Nama Produk" {...form.getInputProps('product_name')} required />
          <TextInput label="Kode Produk (SKU)" {...form.getInputProps('product_code')} required />
        </SimpleGrid>
        
        <Select 
          label="Subkategori" placeholder="Pilih subkategori" mt="md"
          data={categories.flatMap(cat => cat.sub_categories.map(sub => ({ value: sub.id.toString(), label: `${cat.name} > ${sub.name}` })))}
          searchable required {...form.getInputProps('sub_category_id')}
        />
        
        <Textarea label="Deskripsi" mt="md" {...form.getInputProps('product_description')} minRows={4} />
        
        <TextInput 
          label="Tags"
          description="Pisahkan setiap tag dengan koma (contoh: baut, mur, besi)"
          placeholder="baut, mur, besi"
          mt="md"
          {...form.getInputProps('tags')}
        />
        
        <SimpleGrid cols={{ base: 1, sm: 3 }} mt="md">
            <NumberInput label="Harga" prefix="Rp " thousandSeparator="." decimalSeparator="," {...form.getInputProps('product_price')} required />
            <TextInput label="Ukuran" placeholder="Contoh: 10x20cm" {...form.getInputProps('product_size')} />
            <NumberInput label="Berat" suffix=" kg" decimalScale={2} {...form.getInputProps('product_weight')} />
        </SimpleGrid>
        
        <FileInput 
          label="Gambar Utama" mt="md" placeholder="Pilih atau ganti gambar utama" 
          value={form.values.product_mainimage}
          onChange={(file) => {
            form.setFieldValue('product_mainimage', file);
            setMainImagePreview(file ? URL.createObjectURL(file) : null);
            if (!file) setRemoveMainImage(true);
          }}
        />
        {mainImagePreview && (
          <Box mt="xs" p="xs" style={{ border: '1px solid var(--mantine-color-dark-4)', borderRadius: 'var(--mantine-radius-sm)', maxWidth: 200, position: 'relative' }}>
            <Text size="sm" c="dimmed" mb={4}>Preview:</Text>
            <Image src={mainImagePreview} alt="Main Image Preview" radius="sm" />
            <ActionIcon color="red" variant="filled" size="sm" radius="xl" 
                style={{ position: 'absolute', top: 5, right: 5, zIndex: 1 }}
                title="Hapus Gambar Utama"
                onClick={() => {
                    form.setFieldValue('product_mainimage', null);
                    setMainImagePreview(null);
                    setRemoveMainImage(true);
                }}>
                <IconTrash size={14} />
            </ActionIcon>
          </Box>
        )}
        
        <Group mt="md">
          <div><Text size="sm" fw={500}>Galeri Gambar</Text><Text size="xs" c="dimmed">Tambah atau hapus gambar galeri.</Text></div>
        </Group>
        <Paper withBorder p="xs" mt="xs" radius="md">
          <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }}>
            {existingImages.map((image, index) => (
              <Box key={`existing-${index}`} style={{ position: 'relative' }}>
                <Image src={image.url} radius="sm" />
                <ActionIcon color="red" variant="filled" size="xs" radius="xl" style={{ position: 'absolute', top: 5, right: 5, zIndex: 1 }}
                  onClick={() => setExistingImages(prev => prev.filter((_, i) => i !== index))}>
                  <IconX size={12} />
                </ActionIcon>
              </Box>
            ))}
            {form.values.product_imagelist.map((file, index) => (
              <Box key={`new-${index}`} style={{ position: 'relative' }}>
                <Image src={URL.createObjectURL(file)} radius="sm" alt="Preview" />
                <ActionIcon color="red" variant="filled" size="xs" radius="xl" style={{ position: 'absolute', top: 5, right: 5, zIndex: 1 }}
                  onClick={() => form.setFieldValue('product_imagelist', form.values.product_imagelist.filter((_, i) => i !== index))}>
                  <IconX size={12} />
                </ActionIcon>
              </Box>
            ))}
            <FileButton onChange={(files) => form.setFieldValue('product_imagelist', [...form.values.product_imagelist, ...files])} multiple accept="image/png,image/jpeg,image/webp">
              {(props) => (
                <Button {...props} variant="light" h="100%" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 80 }}>
                  <IconUpload />
                </Button>
              )}
            </FileButton>
          </SimpleGrid>
        </Paper>
        
        <Switch label="Tampilkan Produk di Toko" mt="lg" {...form.getInputProps('product_visibility', { type: 'checkbox' })} />
        
        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={() => navigate('/products')}>Batal</Button>
          <Button type="submit" loading={loading}>Simpan Produk</Button>
        </Group>
      </form>
    </Paper>
  );
}