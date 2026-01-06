import { Title, Center, Loader, Text } from '@mantine/core';
import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import BlogForm from '../components/blogs/BlogForm';

export default function BlogEdit() {
  const { blogSlug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.get(`/admin/blogs/${blogSlug}`)
      .then(res => setBlog(res.data.data))
      .finally(() => setLoading(false));
  }, [blogSlug]);

  if (loading) return <Center><Loader /></Center>;
  if (!blog) return <Center><Text color="red">Artikel tidak ditemukan.</Text></Center>;

  return (
    <>
      <Title order={2} mb="lg">Edit Artikel: {blog.blogs_title}</Title>
      <BlogForm blog={blog} />
    </>
  );
}