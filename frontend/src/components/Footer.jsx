import { Link } from "react-router-dom";
import Reveal from "./Reveal.jsx";
import logo from "../assets/logo.png";

export default function Footer() {
  return (
    <footer className="site">
      <Reveal className="wrap footer-grid" y={16}>
        <div>
          <div className="footer-logo">
            <img src={logo} alt="Harinath Seeds logo" />
            <strong style={{ color: "var(--white)", fontFamily: "'Fraunces',serif", fontSize: "17px" }}>Harinath Seeds</strong>
          </div>
          <p>Trusted seed merchants since 1998, supplying vegetable, flower, fruit, herb and grain seeds to farmers and home gardeners across all 28 states and 8 union territories of India. From our fields to your future.</p>
        </div>
        <div>
          <h5>Shop</h5>
          <p>
            <Link to="/shop">All Seeds</Link><br />
            <Link to="/track">Track your order</Link>
          </p>
        </div>
        <div>
          <h5>Shipping &amp; Support</h5>
          <p>
            Free delivery on orders above ₹499<br />
            Cash on Delivery available pan-India<br />
            Dispatch in 1–2 business days<br />
            support@harinathseeds.in
          </p>
        </div>
      </Reveal>
      <div className="footer-bottom wrap">© {new Date().getFullYear()} Harinath Seeds — Quality Seeds · Healthy Crops · Better Tomorrow.</div>
    </footer>
  );
}
