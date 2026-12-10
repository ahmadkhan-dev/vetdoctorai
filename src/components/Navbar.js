import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslationContext } from "../context/TranslationContext";
import "./Navbar.css";

const LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about-us" },
  { label: "AI Tools", to: "/tools" },
  { label: "Pricing", to: "/pricing" },
  { label: "Reviews", to: "/reviews" },
  { label: "Blog", to: "/blogs" },
];

function Navbar() {
  const { t, i18n } = useTranslation();
  const { setLanguage: setDynamicLanguage } = useTranslationContext();
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname.replace(/\/+$/, "") || "/";
  const overlayHero = path === "/" || path === "/tools" || path === "/pricing";
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("user"));

    const handleStorageChange = () => {
      setIsLoggedIn(!!localStorage.getItem("user"));
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleLanguageChange = (e) => {
    i18n.changeLanguage(e.target.value);
    setDynamicLanguage(e.target.value);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    navigate("/sign-in");
    setMobileMenuOpen(false);
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <>
    <header className="site-nav">
      <div className="site-nav__shell">
        <Link to="/" className="site-nav__brand" onClick={closeMobileMenu} aria-label="Vet Doctor AI home">
          <img
            className="site-nav__logo"
            src="/images/logo-paw.png"
            alt=""
            width={32}
            height={32}
          />
          <span className="site-nav__brand-text">
            Vet Doctor <span className="site-nav__brand-ai">AI</span>
          </span>
        </Link>

        <nav aria-label="Primary">
          <ul className="site-nav__links">
            {LINKS.map((link) => (
              <li key={link.label}>
                <Link className="site-nav__link" to={link.to}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-nav__actions">
          <select
            className="site-nav__lang"
            onChange={handleLanguageChange}
            value={i18n.language}
            aria-label="Select language"
          >
            <option value="en">EN</option>
            <option value="ur">UR</option>
            <option value="hi">HI</option>
            <option value="zh">ZH</option>
            <option value="th">TH</option>
            <option value="de">DE</option>
          </select>

          {isLoggedIn ? (
            <>
              <Link className="site-nav__auth" to="/account/usage">
                My Usage
              </Link>
              <button type="button" className="site-nav__auth" onClick={handleLogout}>
                {t("logout")}
              </button>
            </>
          ) : (
            <Link className="site-nav__auth" to="/sign-in">
              {t("signin")}
            </Link>
          )}

          <Link className="site-nav__cta" to="/tools/text-diagnosis">
            Check Symptoms
          </Link>
        </div>

        <button
          type="button"
          className="site-nav__toggle"
          aria-expanded={mobileMenuOpen}
          aria-controls="site-nav-mobile"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          <span className="site-nav__toggle-bars" />
        </button>
      </div>

      <div
        id="site-nav-mobile"
        className={`site-nav__mobile${mobileMenuOpen ? " is-open" : ""}`}
      >
        <ul className="site-nav__mobile-links">
          {LINKS.map((link) => (
            <li key={link.label}>
              <Link className="site-nav__mobile-link" to={link.to} onClick={closeMobileMenu}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <Link
          className="site-nav__mobile-cta"
          to="/tools/text-diagnosis"
          onClick={closeMobileMenu}
        >
          Check Symptoms
        </Link>

        <div className="site-nav__mobile-meta">
          <select
            className="site-nav__lang"
            onChange={handleLanguageChange}
            value={i18n.language}
            aria-label="Select language"
          >
            <option value="en">English</option>
            <option value="ur">اردو</option>
            <option value="hi">हिंदी</option>
            <option value="zh">中国人</option>
            <option value="th">ไทย</option>
            <option value="de">Deutsch</option>
          </select>

          {isLoggedIn ? (
            <>
              <Link className="site-nav__mobile-link" to="/account/usage" onClick={closeMobileMenu}>
                My Usage
              </Link>
              <button type="button" className="site-nav__auth" onClick={handleLogout}>
                {t("logout")}
              </button>
            </>
          ) : (
            <Link className="site-nav__mobile-link" to="/sign-in" onClick={closeMobileMenu}>
              {t("signin")}
            </Link>
          )}
        </div>
      </div>
    </header>
    <div
      className={`site-nav__spacer${overlayHero ? " site-nav__spacer--overlay" : ""}`}
      aria-hidden="true"
    />
    </>
  );
}

export default Navbar;
