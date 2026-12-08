import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaPinterest,
  FaQuora,
  FaGlobe,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { FaThreads } from "react-icons/fa6";
import T from "../T";
import "./HomeFooter.css";

function HomeFooter() {
  const { t } = useTranslation();

  return (
    <footer className="home-footer">
      <div className="home-footer__main">
        <div className="home-footer__brand">
          <Link to="/" className="home-footer__name" aria-label="Vet Doctor AI home">
            <img
              className="home-footer__mark"
              src="/images/logo-paw.png"
              alt=""
              width={42}
              height={42}
            />
            {t("appName")}
          </Link>
          <p className="home-footer__tag">
            <T>
              Making preliminary pet health insights and triage information accessible, affordable,
              and available 24/7 through AI technology.
            </T>
          </p>
          <div className="home-footer__social">
            <a href="https://www.facebook.com/profile.php?id=61578064170174" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><FaFacebookF /></a>
            <a href="https://www.pinterest.com/vetdoctorai/" target="_blank" rel="noopener noreferrer" aria-label="Pinterest"><FaPinterest /></a>
            <a href="https://www.threads.com/@vetdoctorai?hl=en" target="_blank" rel="noopener noreferrer" aria-label="Threads"><FaThreads /></a>
            <a href="https://www.instagram.com/vetdoctorai/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><FaInstagram /></a>
            <a href="https://www.linkedin.com/feed/update/urn:li:activity:7347911429242413057/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><FaLinkedinIn /></a>
            <a href="https://www.quora.com/profile/Vet-Doctor-Ai" target="_blank" rel="noopener noreferrer" aria-label="Quora"><FaQuora /></a>
          </div>
          <p className="home-footer__disclaimer">
            Vet Doctor AI provides prepaid, non-recurring AI-powered veterinary information and
            image-analysis credit packages. AI-generated output is for general informational
            purposes only and does not replace a licensed veterinarian, clinical diagnosis,
            treatment, or emergency care.
          </p>
        </div>

        <div className="home-footer__col">
          <p><T>Quick Links</T></p>
          <a href="/#"><T>Home</T></a>
          <a href="/#features"><T>Features</T></a>
          <a href="/#ai-features"><T>AI Tools</T></a>
          <Link to="/faq"><T>FAQ</T></Link>
        </div>

        <div className="home-footer__col">
          <p><T>Legal</T></p>
          <Link to="/privacy-policy"><T>Privacy Policy</T></Link>
          <Link to="/terms-of-service"><T>Terms of Service</T></Link>
          <Link to="/refund-policy"><T>Refund Policy</T></Link>
          <Link to="/cookie-policy"><T>Cookie Policy</T></Link>
          <Link to="/medical-disclaimer"><T>Medical Disclaimer</T></Link>
        </div>

        <div className="home-footer__col">
          <p><T>Contact Info</T></p>
          <a href="https://wa.me/447450319545" target="_blank" rel="noopener noreferrer">
            <FaPhone /> +44 7450 319545
          </a>
          <a href="https://www.aivetdoctor.com" target="_blank" rel="noopener noreferrer">
            <FaGlobe /> www.aivetdoctor.com
          </a>
          <a href="mailto:support@aivetdoctor.com">
            <FaEnvelope /> support@aivetdoctor.com
          </a>
          <span>
            <FaMapMarkerAlt /> Unit 903, 9/F., Cameron Comm Centre, 458-468 Hennessy Road, Causeway Bay, Hong Kong
          </span>
          <p className="home-footer__subhead"><T>Company Information</T></p>
          <span>AI Veterinary Solutions Limited</span>
          <span>Vet Doctor AI</span>
          <span>81127380-000-08-26-3</span>
        </div>
      </div>

      <div className="home-footer__bar">
        <span>
          © {new Date().getFullYear()} <Link to="/">Vet Doctor AI</Link>. <T>All rights reserved.</T>
        </span>
      </div>
    </footer>
  );
}

export default HomeFooter;
