import { Title } from '@mantine/core';
import ProductForm from '../components/products/ProductForm';

export default function ProductCreate() {
  return (
    <>
      <Title order={2} mb="lg">Tambah Produk Baru</Title>
      <ProductForm />
    </>
  );
}