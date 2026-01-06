// --- FAQ Management Page (Final Professional Version with Search) ---
import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import toast from 'react-hot-toast';
import { 
    Title, ActionIcon, Group, Center, Paper, Text, Button, 
    Accordion, Box, LoadingOverlay, Modal, TextInput 
} from '@mantine/core';
import { IconPencil, IconTrash, IconPlus, IconGripVertical, IconSearch } from '@tabler/icons-react';
import { useDisclosure, useDebouncedValue } from '@mantine/hooks';
import FaqModal from './FaqModal';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Helper component for each sortable FAQ item
function SortableFaqItem({ faq, handleEdit, handleDelete }) {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: faq.id });
    const style = { transform: CSS.Transform.toString(transform), transition };

    return (
        <div ref={setNodeRef} style={style}>
            <Accordion.Item value={faq.id.toString()}>
                <Accordion.Control>
                    <Group justify="space-between">
                        <Group>
                            <Center {...attributes} {...listeners} style={{ cursor: 'grab', touchAction: 'none' }}>
                                <IconGripVertical size="1.2rem"/>
                            </Center>
                            <Text fw={500}>{faq.question}</Text>
                        </Group>
                        <ActionIcon.Group onClick={(e) => e.stopPropagation()}>
                            <ActionIcon variant="subtle" color="blue" onClick={() => handleEdit(faq)}><IconPencil size="1rem" /></ActionIcon>
                            <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(faq)}><IconTrash size="1rem" /></ActionIcon>
                        </ActionIcon.Group>
                    </Group>
                </Accordion.Control>
                <Accordion.Panel><Text c="dimmed" style={{ whiteSpace: 'pre-wrap' }}>{faq.answer}</Text></Accordion.Panel>
            </Accordion.Item>
        </div>
    );
}

export default function FaqList() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpened, { open: openModal, close: closeModal }] = useDisclosure(false);
  const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [faqToDelete, setFaqToDelete] = useState(null);

  // --- Search State Management ---
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 500);

  const fetchFaqs = () => {
    setLoading(true);
    apiClient.get('/admin/faqs', { params: { search: debouncedSearch } })
        .then(res => {
            setFaqs(res.data.data);
        })
        .finally(() => setLoading(false));
  };

  useEffect(() => { fetchFaqs(); }, [debouncedSearch]);
  
  const handleAdd = () => { setEditingFaq(null); openModal(); };
  const handleEdit = (faq) => { setEditingFaq(faq); openModal(); };
  
  const handleSubmit = async (values) => {
    const isEditing = !!editingFaq;
    const promise = isEditing 
      ? apiClient.put(`/admin/faqs/${editingFaq.id}`, values)
      : apiClient.post('/admin/faqs', values);
    toast.promise(promise, {
      loading: isEditing ? 'Menyimpan...' : 'Menambah...',
      success: () => { fetchFaqs(); return 'FAQ berhasil disimpan!'; },
      error: 'Gagal menyimpan FAQ.',
    });
  };

  const handleDelete = (faq) => {
    setFaqToDelete(faq);
    openDeleteModal();
  };

  const confirmDelete = () => {
    if (!faqToDelete) return;
    const promise = apiClient.delete(`/admin/faqs/${faqToDelete.id}`);
    toast.promise(promise, {
      loading: 'Menghapus...',
      success: () => { fetchFaqs(); closeDeleteModal(); return 'FAQ dihapus!'; },
      error: 'Gagal menghapus.',
    });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      setFaqs((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over.id);
        const newOrder = arrayMove(items, oldIndex, newIndex);
        
        const ordered_ids = newOrder.map(item => item.id);
        apiClient.patch('/admin/faqs/update-order', { ordered_ids })
            .catch(() => toast.error('Gagal memperbarui urutan. Refresh halaman.'));

        return newOrder;
      });
    }
  };

  return (
    <>
      <FaqModal opened={modalOpened} onClose={closeModal} onSubmit={handleSubmit} faq={editingFaq} />
      <Modal opened={deleteModalOpened} onClose={closeDeleteModal} title="Konfirmasi Hapus FAQ" centered>
        <Text>Anda yakin ingin menghapus pertanyaan ini?</Text>
        <Group justify="flex-end" mt="md">
            <Button variant="default" onClick={closeDeleteModal}>Batal</Button>
            <Button color="red" onClick={confirmDelete}>Hapus</Button>
        </Group>
      </Modal>

      <Group justify="space-between" mb="lg">
        <Title order={2}>Manajemen FAQ</Title>
        <Button onClick={handleAdd} leftSection={<IconPlus size={16} />}>Tambah FAQ</Button>
      </Group>

      {/* --- NEW: Search Bar --- */}
      <TextInput
        placeholder="Cari berdasarkan pertanyaan atau jawaban..."
        leftSection={<IconSearch size={16} />}
        value={search}
        onChange={(event) => setSearch(event.currentTarget.value)}
        mb="md"
      />

      <Paper withBorder shadow="sm" radius="md">
        <Box pos="relative" style={{ minHeight: 150 }}>
            <LoadingOverlay visible={loading} />
            <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={faqs.map(faq => faq.id)} strategy={verticalListSortingStrategy}>
                    <Accordion variant="separated">
                        {!loading && faqs.length > 0 ? (
                            faqs.map(faq => (
                                <SortableFaqItem key={faq.id} faq={faq} handleEdit={handleEdit} handleDelete={handleDelete} />
                            ))
                        ) : null}
                    </Accordion>
                </SortableContext>
            </DndContext>
            {!loading && faqs.length === 0 && (
                <Center p="xl">
                  <Text c="dimmed">
                    {debouncedSearch ? `Tidak ada FAQ yang cocok dengan "${debouncedSearch}"` : "Belum ada FAQ."}
                  </Text>
                </Center>
            )}
        </Box>
      </Paper>
    </>
  );
}