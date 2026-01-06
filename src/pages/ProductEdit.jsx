import { Title, Center, Loader, Text } from '@mantine/core';
import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import ProductForm from '../components/products/ProductForm'; // The reusable form component

export default function ProductEdit() {
  const { productSlug } = useParams(); // Get slug from URL
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch product data using the slug
    apiClient.get(`/admin/products/${productSlug}`)
      .then(res => setProduct(res.data.data))
      .catch(() => setError('Gagal memuat data produk.'))
      .finally(() => setLoading(false));
  }, [productSlug]);

  if (loading) return <Center><Loader /></Center>;
  if (error) return <Center><Text color="red">{error}</Text></Center>;

  return (
    <>
      <Title order={2} mb="lg">Edit Produk: {product?.product_name}</Title>
      {/* Pass the fetched product data into the reusable form */}
      <ProductForm product={product} />
    </>
  );
}