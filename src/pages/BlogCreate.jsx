import { Title } from '@mantine/core';
import BlogForm from '../components/blogs/BlogForm';

export default function BlogCreate() {
  return (
    <>
      <Title order={2} mb="lg">Tulis Artikel Baru</Title>
      <BlogForm />
    </>
  );
}