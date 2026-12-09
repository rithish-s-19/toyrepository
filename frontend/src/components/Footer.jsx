import { Heart } from "lucide-react";

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-left">
        <h3>
          🧸 Toy<span>Joy</span>
        </h3>

        <p>
          Making childhood more colorful, one toy at a time!
        </p>
      </div>

      <div className="footer-center">
        <p>
          © 2026 ToyJoy. All Rights Reserved.
        </p>

        <p>
          Made with <Heart size={14} fill="#f45c9b" color="#f45c9b" /> for kids.
        </p>
      </div>

    </footer>
  );
}

export default Footer;