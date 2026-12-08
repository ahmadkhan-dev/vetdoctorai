import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getBlogs, getCategories } from "../utils/api";
import Navbar from "./Navbar";
import Footer from "./Footer";
import BlogHero from "../pages/BlogHero";
import BlogCta from "../pages/BlogCta";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";

const BLOGS_PER_PAGE = 6;

const Blog = () => {
  const { t } = useTranslation();
  const { id: categoryId } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [currentCategory, setCurrentCategory] = useState(categoryId || "");
  const [isLoading, setIsLoading] = useState(true);

  const fetchCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching categories:", error);
      setCategories([]);
    }
  };

  const fetchBlogs = async (catId, pageNum = 1) => {
    setIsLoading(true);
    try {
      const response = await getBlogs(pageNum, BLOGS_PER_PAGE, {
        status: "Publish",
        categoryId: catId || undefined,
      });
      const data = response?.data || {};
      setBlogs(Array.isArray(data.blogs) ? data.blogs : []);
      setTotalPages(Math.max(1, Number(data.totalPages) || 1));
      setPage(Number(data.currentPage) || pageNum);
    } catch (error) {
      console.error("Error fetching blogs:", error);
      setBlogs([]);
      setTotalPages(1);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategoryChange = (e) => {
    const selectedId = e.target.value;
    setCurrentCategory(selectedId);
    setPage(1);
    navigate(selectedId ? `/category/${selectedId}` : `/blogs`);
  };

  const goToPage = (next) => {
    const clamped = Math.min(totalPages, Math.max(1, next));
    if (clamped === page) return;
    setPage(clamped);
    fetchBlogs(categoryId, clamped);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    fetchCategories();
    setCurrentCategory(categoryId || "");
    setPage(1);
    fetchBlogs(categoryId, 1);
  }, [categoryId]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
    hover: {
      y: -5,
      boxShadow:
        "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    },
  };

  const imageVariants = {
    hover: {
      scale: 1.05,
      transition: {
        duration: 0.4,
      },
    },
  };

  return (
    <>
      <Helmet>
        <title>Blogs | Vet Doctor AI</title>
        <meta
          name="description"
          content="Explore expert insights, AI-driven pet care tips, and the latest updates from Vet Doctor AI. Stay informed with blogs designed for every pet owner."
        />
        <link
          rel="canonical"
          href={`https://aivetdoctor.com${window.location.pathname}`}
        />
      </Helmet>
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar />
        <BlogHero />

        <main className="flex-grow container mx-auto px-4 py-10 md:py-14">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex justify-center mb-12"
            >
              <div className="relative w-full max-w-md">
                <select
                  value={currentCategory}
                  onChange={handleCategoryChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-700 shadow-sm appearance-none"
                >
                  <option value="">{t("blog_all_categories")}</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </motion.div>

            {isLoading && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(6)].map((_, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 animate-pulse"
                  >
                    <div className="bg-gray-200 h-48 w-full"></div>
                    <div className="p-6 space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded"></div>
                      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                      <div className="h-8 bg-gray-200 rounded w-1/3 mt-4"></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!isLoading && blogs.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <div className="mx-auto w-24 h-24 mb-6 text-gray-300">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                      d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-medium text-gray-900 mb-2">
                  {t("blog_no_articles")}
                </h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  {currentCategory
                    ? t("blog_no_articles_in_category")
                    : t("blog_coming_soon")}
                </p>
              </motion.div>
            )}

            {!isLoading && blogs.length > 0 && (
              <>
                <motion.div
                  key={page}
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                  {blogs.map((blog) => (
                    <motion.article
                      key={blog.id}
                      variants={cardVariants}
                      whileHover="hover"
                      className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:border-gray-200 transition-all duration-300"
                    >
                      <motion.div
                        variants={imageVariants}
                        className="overflow-hidden relative"
                      >
                        {blog.images?.length > 0 ? (
                          <img
                            src={`${process.env.REACT_APP_IMAGE_BASE_URL}${blog.images[0]}`}
                            alt={blog.title}
                            className="w-full h-56 object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <div className="w-full h-56 bg-gradient-to-r from-blue-50 to-purple-50 flex items-center justify-center">
                            <svg
                              className="w-16 h-16 text-gray-300"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1"
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                          </div>
                        )}
                        <div className="absolute bottom-4 left-4">
                          <span className="bg-white/90 backdrop-blur-sm text-xs font-medium px-2.5 py-1 rounded-full text-gray-800 shadow-sm">
                            {categories.find((c) => c.id === blog.category_id)
                              ?.name || t("blog_uncategorized")}
                          </span>
                        </div>
                      </motion.div>
                      <div className="p-6">
                        <div className="flex items-center text-xs font-medium uppercase tracking-wide text-gray-400 mb-3">
                          <span>
                            {new Date(blog.created_at).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              }
                            )}
                          </span>
                          <span className="mx-2">•</span>
                          <span>
                            {Math.ceil((blog.content?.length || 0) / 1500)}{" "}
                            {t("blog_min_read")}
                          </span>
                        </div>
                        <h2 className="text-2xl font-extrabold text-gray-900 mb-3 leading-snug tracking-tight line-clamp-2">
                          <button
                            onClick={() => navigate(`/blog/${blog.id}`)}
                            className="w-full text-left border-0 outline-none bg-transparent p-0 m-0 font-inherit hover:text-[#6c63ff] transition-colors"
                            style={{ font: "inherit", color: "inherit" }}
                          >
                            {blog.title}
                          </button>
                        </h2>
                        <p className="text-gray-600 mb-4 leading-relaxed line-clamp-3">
                          {blog.description}
                        </p>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => navigate(`/blog/${blog.id}`)}
                          className="px-4 py-2 bg-[#6c63ff] text-white rounded-lg hover:bg-[#ff6584] transition-colors text-sm font-medium flex items-center"
                        >
                          {t("blog_read_more")}
                          <svg
                            className="w-4 h-4 ml-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M14 5l7 7m0 0l-7 7m7-7H3"
                            />
                          </svg>
                        </motion.button>
                      </div>
                    </motion.article>
                  ))}
                </motion.div>

                {totalPages > 1 && (
                  <div
                    className="flex items-center justify-center gap-3 mt-12"
                    aria-label="Blog pages"
                  >
                    <button
                      type="button"
                      disabled={page <= 1 || isLoading}
                      onClick={() => goToPage(page - 1)}
                      className="px-5 py-2.5 rounded-full border border-gray-200 bg-white text-gray-800 text-sm font-bold disabled:opacity-45 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    >
                      Previous
                    </button>
                    <span className="min-w-[3.5rem] text-center text-sm font-bold text-gray-500">
                      {page} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= totalPages || isLoading}
                      onClick={() => goToPage(page + 1)}
                      className="px-5 py-2.5 rounded-full bg-[#e87119] border border-[#e87119] text-white text-sm font-bold disabled:opacity-45 disabled:cursor-not-allowed hover:bg-[#d46512] transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </main>

        <BlogCta />
        <Footer />
      </div>
    </>
  );
};

export default Blog;
