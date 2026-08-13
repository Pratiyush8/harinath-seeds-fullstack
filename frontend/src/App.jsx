import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { pageVariants } from "./motion/variants.js";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import CustomerProtectedRoute from "./components/CustomerProtectedRoute.jsx";
import AdminLayout from "./components/AdminLayout.jsx";
import { useCategories } from "./context/CategoriesContext.jsx";

import Home from "./pages/Home.jsx";
import Shop from "./pages/Shop.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Checkout from "./pages/Checkout.jsx";
import OrderSuccess from "./pages/OrderSuccess.jsx";
import TrackOrder from "./pages/TrackOrder.jsx";
import CustomerLogin from "./pages/CustomerLogin.jsx";
import CustomerRegister from "./pages/CustomerRegister.jsx";
import MyAccount from "./pages/MyAccount.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminProducts from "./pages/AdminProducts.jsx";
import AdminOrders from "./pages/AdminOrders.jsx";
import AdminCategories from "./pages/AdminCategories.jsx";
import AdminPricing from "./pages/AdminPricing.jsx";
import AdminCustomers from "./pages/AdminCustomers.jsx";
import AdminStock from "./pages/AdminStock.jsx";
import AdminInventory from "./pages/AdminInventory.jsx";
import AdminReports from "./pages/AdminReports.jsx";
import AdminSales from "./pages/AdminSales.jsx";
import AdminOffers from "./pages/AdminOffers.jsx";

export default function App() {
  const location = useLocation();
  const { categories } = useCategories();
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <>
      <Header />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={location.pathname}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success/:id" element={<OrderSuccess />} />
            <Route path="/track" element={<TrackOrder />} />
            <Route path="/login" element={<CustomerLogin />} />
            <Route path="/register" element={<CustomerRegister />} />
            <Route
              path="/account"
              element={
                <CustomerProtectedRoute>
                  <MyAccount />
                </CustomerProtectedRoute>
              }
            />

            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="pricing" element={<AdminPricing />} />
              <Route path="customers" element={<AdminCustomers />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="stock" element={<AdminStock />} />
              <Route path="inventory" element={<AdminInventory />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="sales" element={<AdminSales />} />
              <Route path="offers" element={<AdminOffers />} />
            </Route>
          </Routes>
        </motion.div>
      </AnimatePresence>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <CartDrawer categories={categories} />}
    </>
  );
}
