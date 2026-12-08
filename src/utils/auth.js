// src/utils/auth.js
export const getUserType = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  return user?.type || null;
};
