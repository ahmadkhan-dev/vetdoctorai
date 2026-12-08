import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getBlogById } from "../utils/api";
import Footer from "./Footer";
import LoadingSpinner from "./LoadingSpinner";
import Navbar from "./Navbar";
import { Helmet } from "react-helmet-async";
import {
  FacebookShareButton,
  TwitterShareButton,
  LinkedinShareButton,
  WhatsappShareButton,
  FacebookIcon,
  TwitterIcon,
  LinkedinIcon,
  WhatsappIcon,
} from "react-share";
import "../style/BlogContent.css";
const BlogDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const response = await getBlogById(id);
        setBlog(response.data);
        setError(null);
      } catch (err) {
        setError(err.message || "Failed to fetch blog");
        setBlog(null);
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  const handleNextImage = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex + 1) % blog.images.length);
  };

  const handlePrevImage = () => {
    setCurrentImageIndex(
      (prevIndex) => (prevIndex - 1 + blog.images.length) % blog.images.length
    );
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!blog) {
    return <div className="text-center py-20">Blog not found</div>;
  }

  return (
    <>
      {/* ✅ Dynamic SEO Helmet */}
      <Helmet>
        <title>{blog.title} | Vet Doctor AI</title>
        <meta name="description" content={blog.description} />
        {/* Without its own canonical, this page silently inherited the
            homepage's ("https://aivetdoctor.com/") from Dashboard.js's
            Helmet, which is what the prerendered index.html fallback serves
            to crawlers before this component's JS ever mounts — Google was
            reading that and marking every blog post as a duplicate
            "alternate" of the homepage instead of indexing it on its own.
            Hardcoded origin, not window.location.origin: if this route is
            ever added to prerender.js, that renders against
            http://127.0.0.1:8765 and would bake the wrong origin straight
            into the static HTML. */}
        <link rel="canonical" href={`https://aivetdoctor.com/blog/${id}`} />

        {/* Open Graph (for Facebook, LinkedIn, etc.) */}
        <meta property="og:title" content={blog.title} />
        <meta property="og:description" content={blog.description} />
        {blog.images?.length > 0 && (
          <meta
            property="og:image"
            content={`${process.env.REACT_APP_IMAGE_BASE_URL}${blog.images[0]}`}
          />
        )}
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://aivetdoctor.com/blog/${id}`} />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={blog.title} />
        <meta name="twitter:description" content={blog.description} />
        {blog.images?.length > 0 && (
          <meta
            name="twitter:image"
            content={`${process.env.REACT_APP_IMAGE_BASE_URL}${blog.images[0]}`}
          />
        )}
      </Helmet>
    <div className="min-h-screen flex flex-col bg-gray-50 ">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-12 mt-[100px] ">
        <div className="max-w-4xl mx-auto  mt-16">
          <motion.article
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl overflow-hidden shadow-lg"
          >
            {/* Blog Image Gallery */}
            {blog.images?.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="relative overflow-hidden"
              >
                <div className="aspect-w-16 aspect-h-9 w-full h-96">
                  <img
                    src={
                      blog.images[currentImageIndex]
                        ? `${process.env.REACT_APP_IMAGE_BASE_URL}${blog.images[currentImageIndex]}`
                        : "/placeholder.jpg" // fallback image
                    }
                    alt={`${blog.title} - ${currentImageIndex + 1}`}
                    className="w-full h-full object-cover"
                  />
                 {/* <h1>
                   this is:{process.env.REACT_APP_IMAGE_BASE_URL}{JSON.stringify(blog.images[currentImageIndex])}
                 </h1> */}
                </div>

                {/* Navigation arrows for multiple images */}
                {blog.images.length > 1 && (
                  <>
                    <button
                      onClick={handlePrevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/30 text-white p-2 rounded-full hover:bg-black/50 transition-all"
                      aria-label="Previous image"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 19l-7-7 7-7"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={handleNextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/30 text-white p-2 rounded-full hover:bg-black/50 transition-all"
                      aria-label="Next image"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </button>
                  </>
                )}

                {/* Image counter */}
                {blog.images.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                    {currentImageIndex + 1} / {blog.images.length}
                  </div>
                )}
              </motion.div>
            )}

            {/* Blog Content */}
            <div className="p-8">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="mb-8"
              >
                <div className="mb-6">
                  {/* Top Row: Title and Back Button */}
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight tracking-tight">
                      {blog.title}
                    </h1>
                    <button
                      onClick={() => navigate(-1)}
                      className="shrink-0 flex items-center gap-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10 19l-7-7m0 0l7-7m-7 7h18"
                        />
                      </svg>
                      Back
                    </button>
                  </div>

                  {/* Bottom Row: Date and Share Icons */}
                  <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                    <div className="flex items-center text-gray-500">
                      <span className="text-sm font-medium">
                        {new Date(blog.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                       <FacebookShareButton url={window.location.href}>
                        <FacebookIcon size={32} round />
                      </FacebookShareButton>
                      <TwitterShareButton url={window.location.href} title={blog.title}>
                        <TwitterIcon size={32} round />
                      </TwitterShareButton>
                      <LinkedinShareButton url={window.location.href} title={blog.title} summary={blog.description}>
                        <LinkedinIcon size={32} round />
                      </LinkedinShareButton>
                      <WhatsappShareButton url={window.location.href} title={blog.title}>
                        <WhatsappIcon size={32} round />
                      </WhatsappShareButton>
                    </div>
                  </div>
                </div>

                <p className="text-lg text-gray-600 mb-6 leading-relaxed">{blog.description}</p>
              </motion.div>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="blog-content"
              >
                <div
                  dangerouslySetInnerHTML={{ __html: blog.content }}
                />
              </motion.div>

              {/* Thumbnail gallery */}
              {blog.images?.length > 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.6 }}
                  className="mt-8 pt-6 border-t border-gray-100"
                >
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    More Images
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {blog.images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`relative overflow-hidden rounded-lg aspect-square border-0 p-0 bg-transparent ${
                          currentImageIndex === index
                            ? "ring-2 ring-blue-500"
                            : ""
                        }`}
                      >
                        <img
                          src={`${process.env.REACT_APP_IMAGE_BASE_URL}${image}`}
                          alt={`Thumbnail ${index + 1}`}
                          className="w-full h-full object-cover hover:opacity-90 transition-opacity"
                        />
                        {currentImageIndex === index && (
                          <div className="absolute inset-0 bg-black/20"></div>
                        )}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </motion.article>
        </div>
      </main>
      <Footer />
    </div>
    </>
  );
};

export default BlogDetails;
