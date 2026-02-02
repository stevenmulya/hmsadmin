import { useEffect, useState } from 'react';
import { 
  TextInput, Textarea, Button, Group, SimpleGrid, NumberInput, 
  Select, Switch, FileInput, Paper, Text, Image, ActionIcon, FileButton, Box, Stack, Divider 
} from '@mantine/core';
import { useForm } from '@mantine/form';
import apiClient from '../../api/apiClient';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { IconX, IconUpload, IconTrash, IconPhoto } from '@tabler/icons-react';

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
      product_price: '',
      product_description: '',
      product_visibility: true,
      product_mainimage: null,
      product_imagelist: [],
      tags: '',
      product_size: '',
      product_weight: '',
    },
    validate: {
      product_name: (value) => (value.length < 3 ? 'Nama produk minimal 3 karakter' : null),
      product_code: (value) => (value.length < 1 ? 'Kode produk wajib diisi' : null),
      sub_category_id: (value) => (!value ? 'Pilih subkategori' : null),
      product_price: (value) => (value <= 0 ? 'Harga harus lebih dari 0' : null),
    },
  });
  
  // Fetch Categories
  useEffect(() => {
    apiClient.get('/admin/categories')
      .then(res => setCategories(res.data.data))
      .catch(() => toast.error("Gagal memuat kategori"));
  }, []);

  // Populate Form if Editing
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

  // Cleanup Object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (mainImagePreview && !mainImagePreview.startsWith('http')) {
        URL.revokeObjectURL(mainImagePreview);
      }
      form.values.product_imagelist.forEach(file => URL.revokeObjectURL(file.preview));
    };
  }, [mainImagePreview, form.values.product_imagelist]);

  const handleSubmit = async (values) => {
    setLoading(true);
    const formData = new FormData();

    // Append Basic Fields
    formData.append('product_name', values.product_name);
    formData.append('sub_category_id', values.sub_category_id);
    formData.append('product_code', values.product_code);
    formData.append('product_price', values.product_price);
    formData.append('product_description', values.product_description || '');
    formData.append('tags', values.tags || '');
    formData.append('product_size', values.product_size || '');
    formData.append('product_weight', values.product_weight || 0);
    formData.append('product_visibility', values.product_visibility ? '1' : '0');

    // Append Main Image
    if (values.product_mainimage instanceof File) {
      formData.append('product_mainimage', values.product_mainimage);
    }

    // Append New Gallery Images
    values.product_imagelist.forEach(file => {
      formData.append('product_imagelist[]', file);
    });

    // Handle Edit Specifics (Method Spoofing & Existing Images)
    if (isEditing) {
      formData.append('_method', 'PUT'); // Trick Laravel to treat POST as PUT
      
      if (removeMainImage) {
        formData.append('remove_main_image', '1');
      }

      existingImages.forEach(img => {
        formData.append('existing_imagelist_paths[]', img.path);
      });
    }

    try {
      // Always use POST when sending FormData (even for edits)
      const url = isEditing ? `/admin/products/${product.slug}` : '/admin/products';
      await apiClient.post(url, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success(isEditing ? 'Produk diperbarui!' : 'Produk ditambahkan!');
      navigate('/products');
    } catch (err) {
      console.error(err);
      if (err.response?.status === 422) {
        form.setErrors(err.response.data.errors);
        toast.error("Periksa kembali inputan anda");
      } else {
        toast.error(err.response?.data?.message || 'Terjadi kesalahan saat menyimpan.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Group Subcategories for Select
  const selectData = categories.map((cat) => ({
    group: cat.name,
    items: cat.sub_categories.map((sub) => ({
      value: String(sub.id),
      label: sub.name,
    })),
  }));

  return (
    <Paper withBorder shadow="sm" radius="md" p="xl">
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="lg">
          
          <Group justify="space-between">
             <Text fw={600} size="lg">{isEditing ? `Edit Produk: ${product?.product_name}` : 'Tambah Produk Baru'}</Text>
             <Switch 
                labelPosition="left"
                label="Status Aktif" 
                size="md"
                checked={form.values.product_visibility}
                {...form.getInputProps('product_visibility', { type: 'checkbox' })} 
             />
          </Group>
          <Divider />

          <SimpleGrid cols={{ base: 1, md: 2 }}>
            <TextInput label="Nama Produk" placeholder="Contoh: Baju Kaos Hitam" withAsterisk {...form.getInputProps('product_name')} />
            <TextInput label="Kode Produk (SKU)" placeholder="Contoh: BKH-001" withAsterisk {...form.getInputProps('product_code')} />
          </SimpleGrid>

          <Select 
            label="Kategori" 
            placeholder="Pilih kategori produk"
            data={selectData}
            searchable 
            withAsterisk 
            {...form.getInputProps('sub_category_id')}
          />

          <SimpleGrid cols={{ base: 1, sm: 3 }}>
            <NumberInput 
                label="Harga" 
                prefix="Rp " 
                thousandSeparator="." 
                decimalSeparator="," 
                hideControls
                withAsterisk 
                {...form.getInputProps('product_price')} 
            />
            <TextInput label="Ukuran" placeholder="Contoh: XL, 40x40cm" {...form.getInputProps('product_size')} />
            <NumberInput label="Berat (Kg)" decimalScale={2} placeholder="0.5" {...form.getInputProps('product_weight')} />
          </SimpleGrid>

          <Textarea label="Deskripsi" placeholder="Jelaskan detail produk..." minRows={4} {...form.getInputProps('product_description')} />
          
          <TextInput 
            label="Tags"
            description="Pisahkan dengan koma"
            placeholder="promo, terlaris, baju"
            {...form.getInputProps('tags')}
          />

          <Divider label="Media & Gambar" labelPosition="center" />

          {/* MAIN IMAGE SECTION */}
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <FileInput 
              label="Gambar Utama" 
              placeholder="Upload gambar cover" 
              leftSection={<IconPhoto size={16}/>}
              accept="image/png,image/jpeg,image/webp"
              clearable
              value={form.values.product_mainimage}
              onChange={(file) => {
                form.setFieldValue('product_mainimage', file);
                if (file) {
                  setMainImagePreview(URL.createObjectURL(file));
                  setRemoveMainImage(false);
                } else {
                  setMainImagePreview(null);
                  setRemoveMainImage(true);
                }
              }}
              error={form.errors.product_mainimage}
            />
            
            {mainImagePreview && (
              <Box>
                <Text size="sm" fw={500} mb={5}>Preview Cover:</Text>
                <Box pos="relative" w={120} h={120}>
                    <Image src={mainImagePreview} w={120} h={120} radius="md" fit="cover" />
                    <ActionIcon 
                        color="red" variant="filled" size="sm" radius="xl" 
                        pos="absolute" top={-5} right={-5}
                        onClick={() => {
                            form.setFieldValue('product_mainimage', null);
                            setMainImagePreview(null);
                            setRemoveMainImage(true);
                        }}
                    >
                        <IconX size={12} />
                    </ActionIcon>
                </Box>
              </Box>
            )}
          </SimpleGrid>

          {/* GALLERY SECTION */}
          <Box>
            <Text size="sm" fw={500} mb={5}>Galeri Tambahan</Text>
            <Paper withBorder p="md" radius="md" bg="gray.0">
              <SimpleGrid cols={{ base: 3, sm: 4, md: 6 }}>
                
                {/* Existing Images from DB */}
                {existingImages.map((image, index) => (
                  <Box key={`exist-${image.id || index}`} pos="relative">
                    <Image src={image.url} h={80} radius="sm" fit="cover" />
                    <ActionIcon 
                        color="red" variant="filled" size="xs" radius="xl" 
                        pos="absolute" top={2} right={2}
                        onClick={() => setExistingImages(prev => prev.filter((_, i) => i !== index))}
                    >
                        <IconX size={10} />
                    </ActionIcon>
                  </Box>
                ))}

                {/* New Uploaded Images */}
                {form.values.product_imagelist.map((file, index) => (
                  <Box key={`new-${index}`} pos="relative">
                    <Image src={URL.createObjectURL(file)} h={80} radius="sm" fit="cover" />
                    <ActionIcon 
                        color="red" variant="filled" size="xs" radius="xl" 
                        pos="absolute" top={2} right={2}
                        onClick={() => form.setFieldValue('product_imagelist', form.values.product_imagelist.filter((_, i) => i !== index))}
                    >
                        <IconX size={10} />
                    </ActionIcon>
                  </Box>
                ))}

                {/* Upload Button */}
                <FileButton 
                    onChange={(files) => form.setFieldValue('product_imagelist', [...form.values.product_imagelist, ...files])} 
                    multiple 
                    accept="image/png,image/jpeg,image/webp"
                >
                  {(props) => (
                    <Button {...props} variant="outline" color="gray" h={80} w="100%" style={{ borderStyle: 'dashed' }}>
                      <Stack gap={0} align="center">
                        <IconUpload size={20} />
                        <Text size="xs">Tambah</Text>
                      </Stack>
                    </Button>
                  )}
                </FileButton>

              </SimpleGrid>
            </Paper>
          </Box>

          <Group justify="flex-end" mt="xl">
            <Button variant="default" onClick={() => navigate('/products')}>Batal</Button>
            <Button type="submit" loading={loading} color="blue">Simpan Produk</Button>
          </Group>
        </Stack>
      </form>
    </Paper>
  );
}