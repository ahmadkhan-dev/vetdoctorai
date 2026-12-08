// src/components/AdminRoute.js
import React from "react";
import { Navigate } from "react-router-dom";
import { getUserType } from "../../utils/auth";

const AdminRoute = ({ children }) => {
  const userType = getUserType();

  if (userType !== "admin") {
    return <Navigate to="/sign-in" />;
  }

  return children;
};

export default AdminRoute;
