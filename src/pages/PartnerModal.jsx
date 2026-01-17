import { useEffect, useState } from 'react';
import { Modal, TextInput, Button, Group, FileInput, Image, Switch, Select } from '@mantine/core';
import { useForm } from '@mantine/form';

export default function PartnerModal({ opened, onClose, onSubmit, partner }) {
  const [preview, setPreview] = useState(null);
  const isEditing = !!partner;

  const form = useForm({
    initialValues: {
      name: '',
      link: '',
      type: 'vendor',
      is_visible: true,
      logo: null
    },
    validate: {
      name: (val) => (val.trim().length < 2 ? 'Nama minimal 2 karakter' : null),
      logo: (val) => (isEditing || val ? null : 'Logo wajib diisi saat membuat baru'),
      link: (val) => (val && !/^https?:\/\//i.test(val) ? 'URL harus diawali http:// atau https://' : null),
    },
  });

  useEffect(() => {
    if (opened) {
      if (partner) {
        form.setValues({
          name: partner.name,
          link: partner.link || '',
          type: partner.type,
          is_visible: partner.is_visible,
          logo: null,
        });
        setPreview(partner.logo_url);
      } else {
        form.reset();
        setPreview(null);
      }
    }
  }, [partner, opened]);

  const handleFormSubmit = (values) => {
    const formData = new FormData();
    formData.append('name', values.name);
    formData.append('link', values.link || '');
    formData.append('type', values.type);
    formData.append('is_visible', values.is_visible ? '1' : '0');
    
    if (values.logo) {
      formData.append('logo', values.logo);
    }

    if (isEditing) {
      formData.append('_method', 'PUT');
    }

    onSubmit(formData);
  };

  return (
    <Modal opened={opened} onClose={onClose} title={isEditing ? 'Edit Partner' : 'Tambah Partner Baru'} centered>
      <form onSubmit={form.onSubmit(handleFormSubmit)}>
        <TextInput label="Nama Partner" {...form.getInputProps('name')} required />
        <TextInput label="Website Link" placeholder="https://example.com" mt="md" {...form.getInputProps('link')} />
        <Select label="Tipe" data={['vendor', 'client']} {...form.getInputProps('type')} required mt="md" />
        <FileInput 
          label="Logo Partner" 
          mt="md" 
          placeholder={isEditing ? "Kosongkan jika tidak ingin ganti" : "Pilih logo"}
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          onChange={(file) => {
            form.setFieldValue('logo', file);
            setPreview(file ? URL.createObjectURL(file) : partner?.logo_url);
          }}
          required={!isEditing}
        />
        {preview && <Image src={preview} w={100} h="auto" mt="sm" radius="sm" />}
        <Switch 
          label="Tampilkan Partner" 
          mt="lg" 
          {...form.getInputProps('is_visible', { type: 'checkbox' })} 
          checked={form.values.is_visible} 
        />
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={onClose}>Batal</Button>
          <Button type="submit">{isEditing ? 'Simpan Perubahan' : 'Tambah Partner'}</Button>
        </Group>
      </form>
    </Modal>
  );
}