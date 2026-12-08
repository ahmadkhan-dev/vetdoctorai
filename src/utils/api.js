import axios from "axios";
// Always fall back to "/api" so the frontend works even when the build was
// produced without REACT_APP_API_BASE_URL set in .env. Nginx proxies /api/* to
// the Node backend on the same host, so this is the canonical production base.
const baseUrl = process.env.REACT_APP_API_BASE_URL || "/api";
// const baseUrl='http://localhost:5000/api'
// const gptAiKey = process.env.REACT_APP_GEMINI_API_KEY;

export const analyzeFile = async (formData, onChunk = null) => {
  const hasImage = formData.has("image") || formData.has("skinImage");
  const hasText = formData.has("text");
  const hasLanguage = formData.has("language");

  const userText = hasText ? formData.get("text") : "";
  const language = hasLanguage ? formData.get("language") : "English";

  if (!userText && !hasImage) {
    return {
      status: "error",
      message: "Please provide an image or text description.",
    };
  }

  let prompt = "";
  if (userText) {
    prompt += `I am reporting a health issue that my animal is currently experiencing:\n"${userText}".\n\n`;
  }

  prompt += `Based on the information above, please identify the following in a clear numbered list:

1. Animal name  
2. Issue or disease name (if identifiable)  
3. Common causes  
4. Symptoms (key observations)  
5. Treatment Plan**  
- **Medications**: Names and dosage ranges (clarify: "Requires vet confirmation").  
- **Home Care**: Actionable steps (e.g., "Clean with saline").  
- **Emergency**: "Seek vet if..."
6. Prevention (actionable tips)  
7. Nutrition (essential advice)

Respond clearly and directly in ${language}. Be concise but cover all essential medical points.
`;

  try {
    const body = {
      prompt: prompt,
      model: "gpt-4o-mini",
      stream: !!onChunk
    };

    if (hasImage) {
      const file = formData.get("image") || formData.get("skinImage");
      const base64DataUrl = await fileToBase64(file);
      const mimeType = base64DataUrl.split(';')[0].split(':')[1];
      const base64Content = base64DataUrl.split(',')[1];
      
      body.base64Image = base64Content;
      body.mimeType = mimeType;
    }

    const response = await fetch(`${baseUrl}/ai/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `Server error: ${response.statusText}`);
    }

    if (onChunk) {
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.slice(6).trim();
            if (dataStr === "[DONE]") break;

            try {
              const data = JSON.parse(dataStr);
              if (data.content) {
                accumulatedText += data.content;
                onChunk(accumulatedText);
              }
            } catch (e) {
              console.error("Error parsing stream chunk", e);
            }
          }
        }
      }
      return { status: "success", message: accumulatedText };
    } else {
      const data = await response.json();
      return {
        status: "success",
        message: data.message,
      };
    }
  } catch (error) {
    console.error("Analysis error:", error);
    return {
      status: "error",
      message: error.message || "Failed to get diagnosis.",
    };
  }
};

// ✅ Convert file to base64 with full data URL
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result); // includes data:image/... prefix
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

//admin api
export const signUp = async (data) => {
  return axios.post(`${baseUrl}/auth/register`, data);
};

export const signIn = async (data) => {
  return axios.post(`${baseUrl}/auth/login`, data);
};
// api/auth.js or wherever your API helpers are defined

export const signInWithGoogle = async (data) => {
  return axios.post(`${baseUrl}/auth/google-login`, data);
};

export const getPlans = async () => {
  return axios.get(`${baseUrl}/plans`);
};

export const putPlan = async (id, data) => {
  return axios.put(`${baseUrl}/plans/${id}`, data);
};

export const getUsers = async () => {
  return axios.get(`${baseUrl}/users`);
};

export const deleteUser = async (id) => {
  return axios.delete(`${baseUrl}/users/${id}`);
};

export const getAdminSubscriptions = async () => {
  return axios.get(`${baseUrl}/billing/admin/subscriptions`);
};

export const getAdminDashboardStats = async () => {
  return axios.get(`${baseUrl}/billing/admin/dashboard-stats`);
};

export const updateAdminSubscription = async (id, data) => {
  return axios.patch(`${baseUrl}/billing/admin/subscriptions/${id}`, data);
};

// Get blogs (paginated). Optional filters: { status, categoryId }
export const getBlogs = (page = 1, limit = 10, filters = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (filters.status) params.set("status", filters.status);
  if (filters.categoryId) params.set("categoryId", filters.categoryId);
  return axios.get(`${baseUrl}/blogs?${params.toString()}`);
};

export const createBlog = (formData) => {
  return axios.post(`${baseUrl}/blogs`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// Update blog
export const updateBlog = (id, blogData) => {
  return axios.put(`${baseUrl}/blogs/${id}`, blogData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const getBlogById = (id) => {
  return axios.get(`${baseUrl}/blogs/${id}`);
};

// Delete blog
export const deleteBlog = (id) => {
  return axios.delete(`${baseUrl}/blogs/${id}`);
};

// Upload images
export const uploadImage = (file) => {
  const formData = new FormData();
  formData.append("image", file); // Changed from "images" to "image" to match backend

  return axios.post(`${baseUrl}/blogs/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const getAllBlogs = () => {
  return axios.get(`${baseUrl}/blogs/all`);
};

// For blogs by category
export const getBlogsByCategoryId = (categoryId) => {
  return axios.get(`${baseUrl}/blogs/category/${categoryId}`);
};

// GET /api/payments
export const getPaymentMethods = () => {
  return axios.get(`${baseUrl}/payments`);
};

// PUT /api/payments/:id
export const updatePaymentMethod = (id, data) => {
  return axios.put(`${baseUrl}/payments/${id}`, data);
};

export const getCategories = () => {
  return axios.get(`${baseUrl}/Categories`);
};

export const createCategory = (data) => {
  return axios.post(`${baseUrl}/Categories`, data);
};

export const updateCategory = (id, data) => {
  return axios.put(`${baseUrl}/Categories/${id}`, data);
};

export const deleteCategory = (id) => {
  return axios.delete(`${baseUrl}/Categories/${id}`);
};

// GET reviews
export const getReviews = async () => {
  return axios.get(`${baseUrl}/reviews`);
};

// POST review
export const postReview = async (formData) => {
  return axios.post(`${baseUrl}/reviews`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// GET booked hours (ET) for a given date, so the /consultation booking
// calendar can grey out taken slots.
export const getConsultationAvailability = (dateStr) => {
  return axios.get(`${baseUrl}/consultation/availability`, { params: { date: dateStr } });
};

// POST a consultation booking request. No payment gateway is wired in yet,
// so this just records the request -- payment is collected manually until
// one is added.
export const createConsultationBooking = (payload) => {
  return axios.post(`${baseUrl}/consultation/book`, payload);
};

// GET all consultation booking requests, for the admin bookings list.
export const getConsultationBookings = () => {
  return axios.get(`${baseUrl}/consultation/admin/bookings`);
};
