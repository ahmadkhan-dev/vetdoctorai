import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { signIn, signInWithGoogle } from "../utils/api";
import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { Helmet } from "react-helmet-async";

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Carried through from a paywall redirect (or from sign-up) -- the
  // tool/page the user was trying to reach before being asked to sign in.
  const returnTo = searchParams.get("return_to");

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (!email || !password) {
      setMessage("Email and password are required.");
      setIsSuccess(false);
      setIsLoading(false);
      return;
    }

    try {
      const result = await signIn({ email, password });
      setMessage(result.data.message);
      setIsSuccess(true);
      localStorage.setItem("user", JSON.stringify(result.data));

      const user = JSON.parse(localStorage.getItem("user"));

      setTimeout(() => {
        if (user?.type === "admin") {
          navigate("/admin/");
        } else if (user?.type === "user") {
          navigate(returnTo || "/");
        } else {
          setMessage("Invalid user role.");
          setIsSuccess(false);
        }
      }, 1500);
    } catch (err) {
      setMessage(err.response?.data?.message || "Login failed.");
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsLoading(true);
      try {
        const { data: googleUser } = await axios.get(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: {
              Authorization: `Bearer ${tokenResponse.access_token}`,
            },
          }
        );

        const { name, email } = googleUser;

        const result = await signInWithGoogle({ name, email });
        console.log("The result is:", result);
        setMessage(result.data.message);
        setIsSuccess(true);
        localStorage.setItem("user", JSON.stringify(result.data));

        const user = result.data;

        setTimeout(() => {
          if (user?.type === "admin") {
            navigate("/admin/");
          } else if (user?.type === "user") {
            navigate(returnTo || "/");
          } else {
            setMessage("Invalid user role.");
            setIsSuccess(false);
          }
        }, 1500);
      } catch (err) {
        setMessage(err.response?.data?.message || "Google login failed.");
        setIsSuccess(false);
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => {
      setMessage("Google login failed.");
      setIsSuccess(false);
    },
  });

  return (
    <>
      <Helmet>
        <title>Sign In | Vet Doctor AI</title>
        <meta
          name="description"
          content="Sign in to Vet Doctor AI to access your account, analyze your pet’s health, and connect with licensed veterinarians instantly."
        />
      </Helmet>
      <div className="min-h-screen bg-[#f7f4ef] flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="inline-flex items-center gap-2 mb-4 text-sm font-semibold text-[#57534e] hover:text-[#e87119] transition no-underline"
          >
            <i className="fas fa-arrow-left" aria-hidden="true" />
            Back to home
          </Link>

          <div className="bg-white rounded-2xl border border-[#e8dfd4] shadow-[0_10px_30px_rgba(28,25,23,0.06)] overflow-hidden">
          <div className="bg-[#fff5ee] border-b border-[#e8dfd4] p-6 text-center">
            <Link to="/" className="inline-flex items-center justify-center gap-2.5 no-underline">
              <img
                src="/images/logo-paw.png"
                alt=""
                width={36}
                height={36}
                className="rounded-full object-cover shadow-[0_2px_8px_rgba(232,113,25,0.28)]"
              />
              <span className="text-xl font-bold tracking-tight text-[#1c1917]">
                Vet Doctor <span className="text-[#e87119]">AI</span>
              </span>
            </Link>
            <p className="text-[#78716c] mt-2 text-sm">Sign in to your account</p>
          </div>

          <form onSubmit={handleLogin} className="p-6 space-y-5">
            {message && (
              <div
                className={`p-3 rounded-xl text-sm ${
                  isSuccess
                    ? "bg-[#e8f8ee] text-[#178a45]"
                    : "bg-[#fff1e6] text-[#c2410c]"
                }`}
              >
                {message}
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-[#1c1917] mb-1.5"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-[#e8dfd4] rounded-xl bg-white text-[#1c1917] placeholder:text-[#a8a29e] focus:outline-none focus:ring-2 focus:ring-[rgba(232,113,25,0.25)] focus:border-[#e87119] transition"
                placeholder="your@email.com"
                required
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-[#1c1917] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-11 border border-[#e8dfd4] rounded-xl bg-white text-[#1c1917] placeholder:text-[#a8a29e] focus:outline-none focus:ring-2 focus:ring-[rgba(232,113,25,0.25)] focus:border-[#e87119] transition"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-[#78716c] hover:text-[#e87119]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  <i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-[#e87119] focus:ring-[#e87119] border-[#e8dfd4] rounded"
                />
                <label
                  htmlFor="remember-me"
                  className="ml-2 block text-sm text-[#57534e]"
                >
                  Remember me
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 px-4 rounded-full font-bold text-white bg-[#e87119] hover:bg-[#d46512] shadow-[0_8px_20px_rgba(232,113,25,0.28)] transition-all ${
                isLoading ? "opacity-70 cursor-not-allowed" : ""
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Signing in...
                </span>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <div className="flex flex-col items-center gap-4 px-6 mb-6">
            <div className="flex items-center w-full">
              <div className="flex-grow h-px bg-[#e8dfd4]" />
              <span className="px-3 text-sm text-[#78716c]">Continue with</span>
              <div className="flex-grow h-px bg-[#e8dfd4]" />
            </div>

            <button
              type="button"
              onClick={() => handleGoogleLogin()}
              className="w-full flex items-center justify-center gap-2 border border-[#e8dfd4] rounded-full px-4 py-3 text-sm font-semibold text-[#44403c] bg-white hover:bg-[#fff5ee] hover:border-[#f2c7a3] transition"
            >
              <svg
                className="w-5 h-5"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 48 48"
              >
                <path
                  fill="#4285F4"
                  d="M24 9.5c3.1 0 5.9 1.1 8.1 3.2l6-6C34.3 2.4 29.5 0 24 0 14.8 0 6.9 5.8 2.7 14.3l7.1 5.5C12.1 13.1 17.6 9.5 24 9.5z"
                />
                <path
                  fill="#34A853"
                  d="M46.1 24.5c0-1.5-.1-2.9-.4-4.3H24v8.2h12.4c-.5 2.8-2.1 5.2-4.3 6.9v5.7h7c4.1-3.8 6.5-9.4 6.5-16.5z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.6 28.8c-1.3-2-2-4.4-2-6.8s.7-4.8 2-6.8l-7.1-5.5C1.2 14.8 0 19.3 0 24s1.2 9.2 3.5 13l7.1-5.5z"
                />
                <path
                  fill="#EA4335"
                  d="M24 48c6.5 0 12-2.1 16-5.8l-7-5.7c-2 1.4-4.6 2.2-9 2.2-6.4 0-11.9-3.6-14.7-8.8l-7.1 5.5C6.9 42.2 14.8 48 24 48z"
                />
                <path fill="none" d="M0 0h48v48H0z" />
              </svg>
              Sign in with Google
            </button>
          </div>

          <div className="px-6 pb-6 text-center">
            <p className="text-sm text-[#78716c]">
              Don't have an account?{" "}
              <Link
                to={returnTo ? `/sign-up?return_to=${encodeURIComponent(returnTo)}` : "/sign-up"}
                className="font-semibold text-[#e87119] hover:text-[#d46512] transition"
              >
                Register here
              </Link>
            </p>
          </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default SignIn;
