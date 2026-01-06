import { useEffect } from 'react';
import { Modal, TextInput, Button, Group, Select } from '@mantine/core';
import { useForm } from '@mantine/form';

// This is a reusable modal component for creating or editing a sub-category.
export default function SubCategoryModal({ opened, onClose, onSubmit, categories, parentCategoryId, subCategory }) {
  const isEditing = !!subCategory;

  const form = useForm({
    initialValues: {
      name: '',
      category_id: parentCategoryId?.toString() || '',
    },
    validate: {
      name: (value) => (value.trim().length < 2 ? 'Nama subkategori minimal 2 karakter' : null),
      category_id: (value) => (value ? null : 'Kategori induk harus dipilih'),
    },
  });

  // Effect to populate the form when editing an existing sub-category
  useEffect(() => {
    if (opened) {
        if (isEditing) {
            form.setValues({ 
                name: subCategory.name,
                category_id: subCategory.category_id.toString(),
            });
        } else {
            form.setValues({
                name: '',
                category_id: parentCategoryId?.toString() || '',
            });
        }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, subCategory, parentCategoryId]);

  const handleSubmit = (values) => {
    onSubmit(values);
    onClose();
    form.reset();
  };

  return (
    <Modal opened={opened} onClose={onClose} title={isEditing ? 'Edit Subkategori' : 'Tambah Subkategori Baru'} centered>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Select
          label="Kategori Induk"
          placeholder="Pilih kategori induk"
          data={categories.map(cat => ({ value: cat.id.toString(), label: cat.name }))}
          {...form.getInputProps('category_id')}
          required
          disabled={!isEditing} // Can't change parent when editing
        />
        <TextInput
          label="Nama Subkategori"
          placeholder="Contoh: Kemeja Lengan Panjang"
          mt="md"
          {...form.getInputProps('name')}
          required
          autoFocus
        />
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={onClose}>Batal</Button>
          <Button type="submit">
            {isEditing ? 'Simpan Perubahan' : 'Tambah Subkategori'}
          </Button>
        </Group>
      </form>
    </Modal>
  );
}