// --- Reusable Blog Post Form Component (Final Professional Version) ---
import { useEffect, useState } from 'react';
import { TextInput, Textarea, Button, Group, Select, Switch, FileInput, Paper, Text, Box, Image, ActionIcon, SimpleGrid, FileButton } from '@mantine/core';
import { useForm } from '@mantine/form';
import apiClient from '../../api/apiClient';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { RichTextEditor, Link } from '@mantine/tiptap';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { IconX, IconTrash, IconUpload } from '@tabler/icons-react';

export default function BlogForm({ blog }) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const isEditing = !!blog;

  const [mainImagePreview, setMainImagePreview] = useState(null);
  const [removeMainImage, setRemoveMainImage] = useState(false);
  const [existingImages, setExistingImages] = useState([]); // Holds existing image objects {path, url}
  
  const form = useForm({
    initialValues: {
      title: '', blog_category_id: '', description: '',
      content: '', is_visible: false, main_image: null,
      imagelist: [], // For new file uploads
    },
  });
  
  const editor = useEditor({
    extensions: [StarterKit, Link],
    content: form.values.content,
    onUpdate: ({ editor }) => {
      form.setFieldValue('content', editor.getHTML());
    },
  });

  useEffect(() => {
    apiClient.get('/admin/blog-categories')
      .then(res => setCategories(res.data.data.map(cat => ({ value: cat.id.toString(), label: cat.name }))));
  }, []);

  // --- THE FIX IS HERE: All fields are now correctly populated ---
  useEffect(() => {
    if (isEditing && blog) {
      form.setValues({
        title: blog.title || '',
        blog_category_id: blog.blog_category_id?.toString() || '',
        description: blog.description || '',
        is_visible: Boolean(blog.is_visible),
        content: blog.content || '',
      });
      editor?.commands.setContent(blog.content || '');
      setMainImagePreview(blog.main_image_url || null);
      setExistingImages(blog.images || []); // Now reads the correct key from the resource
    }
  }, [blog, isEditing, editor]);

  const handleSubmit = async (values) => {
    setLoading(true);
    const formData = new FormData();
    for (const key in values) {
      if (key === 'is_visible') formData.append(key, values[key] ? '1' : '0');
      else if (key === 'imagelist') values[key].forEach(file => formData.append('imagelist[]', file));
      else if (values[key] !== null) formData.append(key, values[key]);
    }
    if (isEditing) {
      formData.append('_method', 'PUT');
      if (removeMainImage) formData.append('remove_main_image', '1');
      existingImages.forEach(img => formData.append('existing_imagelist_paths[]', img.path));
    }
    const url = isEditing ? `/admin/blogs/${blog.slug}` : '/admin/blogs';
    const promise = apiClient.post(url, formData);
    toast.promise(promise, {
      loading: 'Menyimpan artikel...',
      success: () => { navigate('/blogs'); return 'Artikel berhasil disimpan!'; },
      error: (err) => {
        if (err.response?.status === 422) form.setErrors(err.response.data.errors);
        return err.response?.data?.message || 'Gagal menyimpan artikel.';
      },
    }).finally(() => setLoading(false));
  };

  return (
    <Paper withBorder shadow="sm" radius="md" p="md">
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput label="Judul Artikel" {...form.getInputProps('title')} required />
        <Select label="Kategori" data={categories} {...form.getInputProps('blog_category_id')} required mt="md" />
        <Textarea label="Deskripsi Singkat" mt="md" {...form.getInputProps('description')} />
        <Text size="sm" fw={500} mt="md">Konten Artikel</Text>
        <RichTextEditor editor={editor} mt="xs">
          <RichTextEditor.Toolbar sticky><RichTextEditor.ControlsGroup><RichTextEditor.Bold /><RichTextEditor.Italic /></RichTextEditor.ControlsGroup><RichTextEditor.ControlsGroup><RichTextEditor.H1 /><RichTextEditor.H2 /></RichTextEditor.ControlsGroup><RichTextEditor.ControlsGroup><RichTextEditor.Link /></RichTextEditor.ControlsGroup></RichTextEditor.Toolbar>
          <RichTextEditor.Content />
        </RichTextEditor>
        
        {/* --- Main Image Input with Preview and Delete Button --- */}
        <FileInput 
          label="Gambar Utama" mt="md" placeholder="Pilih atau ganti gambar utama" 
          value={form.values.main_image}
          onChange={(file) => {
            form.setFieldValue('main_image', file);
            setMainImagePreview(file ? URL.createObjectURL(file) : null);
            if (!file && isEditing) setRemoveMainImage(true);
          }}
        />
        {mainImagePreview && (
          <Box mt="xs" p="xs" style={{ border: '1px solid var(--mantine-color-dark-4)', borderRadius: 'var(--mantine-radius-sm)', maxWidth: 200, position: 'relative' }}>
            <Image src={mainImagePreview} alt="Preview" radius="sm" />
            <ActionIcon color="red" variant="filled" size="sm" radius="xl" style={{ position: 'absolute', top: 5, right: 5, zIndex: 1 }}
                title="Hapus Gambar Utama"
                onClick={() => {
                    form.setFieldValue('main_image', null);
                    setMainImagePreview(null);
                    setRemoveMainImage(true);
                }}>
                <IconTrash size={14} />
            </ActionIcon>
          </Box>
        )}

        {/* --- Professional Image Gallery Uploader --- */}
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
            {form.values.imagelist.map((file, index) => (
              <Box key={`new-${index}`} style={{ position: 'relative' }}>
                <Image src={URL.createObjectURL(file)} radius="sm" alt="Preview" />
                <ActionIcon color="red" variant="filled" size="xs" radius="xl" style={{ position: 'absolute', top: 5, right: 5, zIndex: 1 }}
                  onClick={() => form.setFieldValue('imagelist', form.values.imagelist.filter((_, i) => i !== index))}>
                  <IconX size={12} />
                </ActionIcon>
              </Box>
            ))}
            <FileButton onChange={(files) => form.setFieldValue('imagelist', [...form.values.imagelist, ...files])} multiple accept="image/png,image/jpeg,image/webp">
              {(props) => (
                <Button {...props} variant="light" h="100%" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 80 }}>
                  <IconUpload />
                </Button>
              )}
            </FileButton>
          </SimpleGrid>
        </Paper>
        
        <Switch label="Terbitkan Artikel" mt="lg" {...form.getInputProps('is_visible', { type: 'checkbox' })} />
        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={() => navigate('/blogs')}>Batal</Button>
          <Button type="submit" loading={loading}>Simpan Artikel</Button>
        </Group>
      </form>
    </Paper>
  );
}