import { useEffect } from 'react';
import { Modal, TextInput, Textarea, Button, Group } from '@mantine/core';
import { useForm } from '@mantine/form';

export default function FaqModal({ opened, onClose, onSubmit, faq }) {
  const form = useForm({
    initialValues: { question: '', answer: '' },
    validate: {
      question: (value) => (value.trim().length < 5 ? 'Pertanyaan minimal 5 karakter' : null),
      answer: (value) => (value.trim().length < 5 ? 'Jawaban minimal 5 karakter' : null),
    },
  });

  useEffect(() => {
    if (faq) {
      form.setValues({ question: faq.question, answer: faq.answer });
    } else {
      form.reset();
    }
  }, [faq, opened]);

  const handleSubmit = (values) => {
    onSubmit(values);
    onClose();
  };

  return (
    <Modal opened={opened} onClose={onClose} title={faq ? 'Edit FAQ' : 'Tambah FAQ Baru'} centered size="lg">
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput label="Pertanyaan" {...form.getInputProps('question')} required />
        <Textarea label="Jawaban" {...form.getInputProps('answer')} required mt="md" minRows={5} autosize />
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={onClose}>Batal</Button>
          <Button type="submit">{faq ? 'Simpan' : 'Tambah'}</Button>
        </Group>
      </form>
    </Modal>
  );
}