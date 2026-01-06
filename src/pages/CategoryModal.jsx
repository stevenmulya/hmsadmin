import { useEffect } from 'react';
import { Modal, TextInput, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

// This is a reusable modal component for creating or editing a category.
export default function CategoryModal({ opened, onClose, onSubmit, category }) {
  const form = useForm({
    initialValues: {
      name: '',
    },
    validate: {
      name: (value) => (value.trim().length < 2 ? 'Nama kategori minimal 2 karakter' : null),
    },
  });

  // Effect to populate the form when editing an existing category
  useEffect(() => {
    if (category) {
      form.setValues({ name: category.name });
    } else {
      form.reset();
    }
  }, [category, opened]);

  const handleSubmit = (values) => {
    onSubmit(values);
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={category ? 'Edit Kategori' : 'Tambah Kategori Baru'}
      centered
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput
          label="Nama Kategori"
          placeholder="Contoh: Baut & Mur"
          {...form.getInputProps('name')}
          required
          autoFocus
        />
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit">
            {category ? 'Simpan Perubahan' : 'Tambah Kategori'}
          </Button>
        </Group>
      </form>
    </Modal>
  );
}