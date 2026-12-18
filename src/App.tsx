
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Public pages
import HomePage from "./pages/HomePage";
import ShopPage from "./pages/ShopPage";
import ContactPage from "./pages/ContactPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import PaymentSuccessPage from "./pages/PaymentSuccessPage";
import PaymentCancelPage from "./pages/PaymentCancelPage";

// Layouts
import AppLayout from "./Layouts/AppLayout";
import AdminLayout from "./Layouts/AdminLayout";

// Admin authentication and protection
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import ProtectedAdminRoute from "./component/admin/ProtectedAdminRoute";

// Admin pages
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminTreatsPage from "./pages/admin/AdminTreatsPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC WEBSITE ROUTES */}
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
        </Route>

        {/* PAYMENT RETURN ROUTES */}
        <Route
          path="/payment/success"
          element={<PaymentSuccessPage />}
        />

        <Route
          path="/payment/cancel"
          element={<PaymentCancelPage />}
        />

        {/* ADMIN LOGIN */}
        <Route
          path="/admin/login"
          element={<AdminLoginPage />}
        />

        {/* PROTECTED ADMIN ROUTES */}
        <Route element={<ProtectedAdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route
              index
              element={<AdminDashboardPage />}
            />

            <Route
              path="treats"
              element={<AdminTreatsPage />}
            />

            <Route
              path="orders"
              element={<AdminOrdersPage />}
            />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
