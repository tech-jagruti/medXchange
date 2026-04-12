import { FiGithub, FiTwitter, FiLinkedin, FiMail } from 'react-icons/fi';
import { ImPlus } from 'react-icons/im';

export default function Footer() {
  return (
    <footer
      className="
        bg-linear-to-br from-[#0D4C92] to-[#016B61]
        text-white
        dark:from-[#0B1A25] dark:to-[#0B1A25]
        transition-colors duration-300
        py-12
      "
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">

          {/* Logo + Tagline */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="
                w-10 h-10 rounded-xl 
                bg-white/20 dark:bg-white/10 
                backdrop-blur-sm 
                flex items-center justify-center
              ">
                <ImPlus className="text-white text-xl" />
              </div>
              <span className="text-2xl font-bold">MedXchange</span>
            </div>

            <p className="text-white/80 dark:text-gray-300 leading-relaxed transition-colors">
              Revolutionizing medical distribution through secure, efficient, and real-time connectivity.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="#home" className="text-white/80 dark:text-gray-300 hover:text-white transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#features" className="text-white/80 dark:text-gray-300 hover:text-white transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#about" className="text-white/80 dark:text-gray-300 hover:text-white transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="#contact" className="text-white/80 dark:text-gray-300 hover:text-white transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Social Icons */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Connect With Us</h3>
            <div className="flex gap-4">

              {[FiGithub, FiTwitter, FiLinkedin, FiMail].map((Icon, idx) => (
                <a
                  key={idx}
                  href="#"
                  className="
                    w-10 h-10 
                    bg-white/20 dark:bg-white/10 
                    rounded-lg 
                    flex items-center justify-center 
                    backdrop-blur-sm
                    hover:bg-white/30 dark:hover:bg-white/20
                    transition-all duration-300
                  "
                >
                  <Icon className="text-xl" />
                </a>
              ))}

            </div>
          </div>

        </div>

        {/* Bottom Line */}
        <div className="border-t border-white/20 pt-8 text-center">
          <p className="text-white/80 dark:text-gray-400 transition-colors">
            © 2025 MedXchange. All Rights Reserved.
          </p>
        </div>

      </div>
    </footer>
  );
}
