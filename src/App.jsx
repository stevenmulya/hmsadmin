import { Routes, Route } from 'react-router-dom';

import AdminLayout from './components/layout/AdminLayout';
import ProtectedRoute from './router/ProtectedRoute';

import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import CustomerList from './pages/CustomerList';
import CustomerDetail from './pages/CustomerDetail';
import CategoryList from './pages/CategoryList';
import ProductList from './pages/ProductList';
import ProductCreate from './pages/ProductCreate';
import ProductEdit from './pages/ProductEdit';
import QuotationList from './pages/QuotationList';
import QuotationDetail from './pages/QuotationDetail';
import BlogCategoryList from './pages/BlogCategoryList';
import BlogList from './pages/BlogList';
import BlogCreate from './pages/BlogCreate';
import BlogEdit from './pages/BlogEdit';
import FaqList from './pages/FaqList';
import PartnerList from './pages/PartnerList';
import SocialList from './pages/SocialList';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<AdminLogin />} />
      
      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/" element={<Dashboard />} />
          
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/customers/:customerUsername" element={<CustomerDetail />} />
          
          <Route path="/quotations" element={<QuotationList />} />
          <Route path="/quotations/:customerUsername/:quotationId" element={<QuotationDetail />} />

          <Route path="/categories" element={<CategoryList />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/products/create" element={<ProductCreate />} />
          <Route path="/products/edit/:productSlug" element={<ProductEdit />} />
          
          <Route path="/blog-categories" element={<BlogCategoryList />} />
          <Route path="/blogs" element={<BlogList />} />
          <Route path="/blogs/create" element={<BlogCreate />} />
          <Route path="/blogs/edit/:blogSlug" element={<BlogEdit />} />

          <Route path="/faqs" element={<FaqList />} />

          <Route path="/partners" element={<PartnerList />} />

          <Route path="/socials" element={<SocialList />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;