import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { signUp } from "../utils/api";
import { Helmet } from "react-helmet-async";

function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Carried through from a paywall redirect (the tool/plan the user was
  // trying to use) so sign-in can send them straight back there instead of
  // just the homepage once they've registered.
  const returnTo = searchParams.get("return_to");

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (!name || !email || !password) {
      setMessage("All fields are required.");
      setIsSuccess(false);
      setIsLoading(false);
      return;
    }

    try {
      const result = await signUp({ name, email, phone, password });
      setMessage(result.data.message);
      setIsSuccess(true);

      setTimeout(() => {
        navigate(returnTo ? `/sign-in?return_to=${encodeURIComponent(returnTo)}` : "/sign-in");
      }, 1500);
    } catch (err) {
      setMessage(err.response?.data?.message || "Registration failed.");
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign Up | Vet Doctor AI</title>
        <meta
          name="description"
          content="Create your account on Vet Doctor AI to instantly analyze your pet’s health, access AI-powered recommendations, and connect with licensed veterinarians 24/7."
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
            <p className="text-[#78716c] mt-2 text-sm">Create your account</p>
          </div>

          <form onSubmit={handleRegister} className="p-6 space-y-5">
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
                htmlFor="name"
                className="block text-sm font-semibold text-[#1c1917] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-[#e8dfd4] rounded-xl bg-white text-[#1c1917] placeholder:text-[#a8a29e] focus:outline-none focus:ring-2 focus:ring-[rgba(232,113,25,0.25)] focus:border-[#e87119] transition"
                placeholder="John Doe"
                required
              />
            </div>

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
                htmlFor="phone"
                className="block text-sm font-semibold text-[#1c1917] mb-1.5"
              >
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 border border-[#e8dfd4] rounded-xl bg-white text-[#1c1917] placeholder:text-[#a8a29e] focus:outline-none focus:ring-2 focus:ring-[rgba(232,113,25,0.25)] focus:border-[#e87119] transition"
                placeholder="e.g., 1234567890"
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

            <div className="flex items-center">
              <input
                id="terms"
                name="terms"
                type="checkbox"
                className="h-4 w-4 text-[#e87119] focus:ring-[#e87119] border-[#e8dfd4] rounded"
                required
              />
              <label htmlFor="terms" className="ml-2 block text-sm text-[#57534e]">
                I agree to the{" "}
                <Link
                  to="/terms-of-service"
                  className="font-semibold text-[#e87119] hover:text-[#d46512]"
                >
                  Terms and Conditions
                </Link>
              </label>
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
                  Creating account...
                </span>
              ) : (
                "Register"
              )}
            </button>
          </form>

          <div className="px-6 pb-6 text-center">
            <p className="text-sm text-[#78716c]">
              Already have an account?{" "}
              <Link
                to={returnTo ? `/sign-in?return_to=${encodeURIComponent(returnTo)}` : "/sign-in"}
                className="font-semibold text-[#e87119] hover:text-[#d46512] transition"
              >
                Sign in here
              </Link>
            </p>
          </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default SignUp;
