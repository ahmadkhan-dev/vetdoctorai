// src/utils/api-cjs.js
const axios = require("axios");

// const baseUrl = "https://api.aivetdoctor.com/api" // Production
const baseUrl = "https://aivetdoctor.com/api"

function getAllBlogsCJS() {
  return axios.get(`${baseUrl}/blogs/all`);
}

// Export using CommonJS
module.exports = {
  getAllBlogsCJS,
};
