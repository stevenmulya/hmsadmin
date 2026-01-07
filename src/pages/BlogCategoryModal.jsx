import { useEffect } from 'react';
import { Modal, TextInput, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

export default function BlogCategoryModal({ opened, onClose, onSubmit, category, onDelete }) {
  const form = useForm({
    initialValues: { name: '' },
    validate: { name: (value) => (value.trim().length < 2 ? 'Nama kategori minimal 2 karakter' : null) },
  });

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
    <Modal opened={opened} onClose={onClose} title={category ? 'Edit Kategori Blog' : 'Tambah Kategori Baru'} centered>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput label="Nama Kategori" {...form.getInputProps('name')} required autoFocus />
        <Group justify="space-between" mt="lg">
          {category ? (
            <Button variant="subtle" color="red" onClick={() => { onDelete(category.id); onClose(); }}>
              Hapus
            </Button>
          ) : <div />}
          <Group>
            <Button variant="default" onClick={onClose}>Batal</Button>
            <Button type="submit">{category ? 'Simpan' : 'Tambah'}</Button>
          </Group>
        </Group>
      </form>
    </Modal>
  );
}