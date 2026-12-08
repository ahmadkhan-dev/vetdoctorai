import React from "react";
import { Routes, Route } from "react-router-dom";
import AdminLayout from "../components/admin/AdminLayout";
import UserList from "../components/admin/UserList";
import DashboardHome from "../components/admin/DashboardHome";
import PricingPlans from "../components/admin/PricingPlans";
import BlogForm from "../components/admin/BlogForm";
import BlogList from "../components/admin/BlogList";
import Payments from "../components/admin/Payments";
import Categories from "../components/admin/Categories";
import Bookings from "../components/admin/Bookings";
import Subscriptions from "../components/admin/Subscriptions";

const AdminDashboard = () => {
  return (
    <AdminLayout>
      <Routes>
        <Route path="/" element={<DashboardHome />} /> {/* Home route */}
        <Route path="plans" element={<PricingPlans />} />
        <Route path="users" element={<UserList />} />
        <Route path="/blogs" element={<BlogList />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/blogs/create" element={<BlogForm />} />
        <Route path="/blogs/edit/:id" element={<BlogForm />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
        <Route path="/bookings" element={<Bookings />} />
      </Routes>
    </AdminLayout>
  );
};

export default AdminDashboard;
