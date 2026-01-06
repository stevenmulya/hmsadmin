import { useEffect, useState } from 'react';
import { Modal, TextInput, Button, Group, FileInput, Image, Switch } from '@mantine/core';
import { useForm } from '@mantine/form';

export default function SocialModal({ opened, onClose, onSubmit, social }) {
  const [preview, setPreview] = useState(null);
  const isEditing = !!social;

  const form = useForm({
    initialValues: {
      name: '',
      platform: '',
      url: '',
      is_visible: true,
      logo: null
    },
    validate: {
      name: (val) => (val.trim().length < 2 ? 'Nama minimal 2 karakter' : null),
      platform: (val) => (val.trim().length < 2 ? 'Platform minimal 2 karakter' : null),
      url: (val) => (/^https?:\/\//i.test(val) ? null : 'URL harus diawali http:// atau https://'),
      logo: (val) => (isEditing || val ? null : 'Logo wajib diisi saat membuat baru'),
    },
  });

  useEffect(() => {
    if (opened) {
      if (social) {
        form.setValues({
          name: social.name,
          platform: social.platform,
          url: social.url,
          is_visible: social.is_visible,
          logo: null, // Always reset file input
        });
        setPreview(social.logo_url);
      } else {
        form.reset();
        setPreview(null);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [social, opened]);

  return (
    <Modal opened={opened} onClose={onClose} title={isEditing ? 'Edit Link Sosial' : 'Tambah Link Baru'} centered>
      <form onSubmit={form.onSubmit((values) => onSubmit(values))}>
        <TextInput label="Nama Link" placeholder="e.g., Instagram Official" {...form.getInputProps('name')} required />
        <TextInput label="Platform" placeholder="e.g., Instagram" mt="md" {...form.getInputProps('platform')} required />
        <TextInput label="URL Lengkap" placeholder="https://instagram.com/username" mt="md" {...form.getInputProps('url')} required />
        <FileInput 
          label="Logo Platform" 
          mt="md" 
          placeholder={isEditing ? "Kosongkan jika tidak ganti" : "Pilih logo"}
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          onChange={(file) => {
            form.setFieldValue('logo', file);
            setPreview(file ? URL.createObjectURL(file) : social?.logo_url);
          }}
          error={form.errors.logo}
          required={!isEditing}
        />
        {preview && <Image src={preview} w={100} h="auto" mt="sm" radius="sm" />}
        <Switch label="Tampilkan Link" mt="lg" {...form.getInputProps('is_visible', { type: 'checkbox' })} />
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={onClose}>Batal</Button>
          <Button type="submit">{isEditing ? 'Simpan Perubahan' : 'Tambah Link'}</Button>
        </Group>
      </form>
    </Modal>
  );
}