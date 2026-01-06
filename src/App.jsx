// --- Main Application Router (Final & Complete Version) ---
// This file defines all the URL paths and maps them to the correct page components.

import { Routes, Route } from 'react-router-dom';

// Import Layouts and Route Guards
import AdminLayout from './components/layout/AdminLayout';
import ProtectedRoute from './router/ProtectedRoute';

// Import All Page Components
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
import SocialList from './pages/SocialList'; // <-- 1. Import the new page component

function App() {
  return (
    <Routes>
      {/* --- Public Route --- */}
      <Route path="/login" element={<AdminLogin />} />
      
      {/* --- Protected Routes --- */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/" element={<Dashboard />} />
          
          {/* Customer Management */}
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/customers/:customerUsername" element={<CustomerDetail />} />
          
          {/* Quotation Management */}
          <Route path="/quotations" element={<QuotationList />} />
          <Route path="/quotations/:customerUsername/:quotationId" element={<QuotationDetail />} />

          {/* Catalog Management */}
          <Route path="/categories" element={<CategoryList />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/products/create" element={<ProductCreate />} />
          <Route path="/products/edit/:productSlug" element={<ProductEdit />} />
          
          {/* Blog Management */}
          <Route path="/blog-categories" element={<BlogCategoryList />} />
          <Route path="/blogs" element={<BlogList />} />
          <Route path="/blogs/create" element={<BlogCreate />} />
          <Route path="/blogs/edit/:blogSlug" element={<BlogEdit />} />

          {/* FAQ Management Route */}
          <Route path="/faqs" element={<FaqList />} />

          {/* Partner Management Route */}
          <Route path="/partners" element={<PartnerList />} />

          {/* --- NEW: Social Link Management Route --- */}
          {/* 2. Add this line to register the Social page route. */}
          <Route path="/socials" element={<SocialList />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;