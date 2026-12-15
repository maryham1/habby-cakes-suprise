import { Music2, MessageCircle, Phone, Mail, MapPin } from "lucide-react";
import { FaInstagram } from "react-icons/fa";
import { Link } from "react-router-dom";

const socialLinks = [
  {
    name: "Instagram",
    icon: FaInstagram,
    href: "https://www.instagram.com/habbycakes12/",
  },
  {
    name: "TikTok",
    icon: Music2,
    href: "https://www.tiktok.com/@habbycakesandsurprise",
  },
  {
    name: "WhatsApp",
    icon: MessageCircle,
    href: "https://wa.me/2349031836785",
  },
];

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "About", href: "/#about" },
  { name: "Services", href: "/#services" },
  { name: "Shop", href: "/shop" },
  { name: "Contact", href: "/contact" },
];

const Footer = () => {
  return (
    <footer id="contact" className="bg-[#021C73] px-5 pb-5 pt-14 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white p-1.5">
              <img
                src="/images/logo.png"
                alt="Habby Cakes and Surprise"
                className="h-full w-full object-contain"
              />
            </div>

            <span className="text-lg font-bold leading-tight text-white">
              Habby Cakes
              <br />& Surprise
            </span>
          </Link>

          <p className="mt-5 max-w-xs text-sm leading-6 text-blue-100">
            Cakes, surprises, events and more. We help you celebrate life's
            special moments.
          </p>

          {/* Social Media */}
          <div className="mt-6 flex gap-3">
            {socialLinks.map(({ name, icon: Icon, href }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name}
                className="rounded-full bg-white/10 p-3 text-white transition hover:bg-white hover:text-[#021C73]"
              >
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-bold">Quick Links</h3>

          <ul className="mt-5 space-y-3 text-sm text-blue-100">
            {quickLinks.map((link) => (
              <li key={link.name}>
                <Link to={link.href} className="transition hover:text-white">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Services */}
        <div>
          <h3 className="font-bold">Our Services</h3>

          <ul className="mt-5 space-y-3 text-sm text-blue-100">
            <li>Cakes & Pastries</li>
            <li>Food Glamour</li>
            <li>Gift Items</li>
            <li>Event Hosting</li>
            <li>Surprise Packages</li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="font-bold">Contact Us</h3>

          <ul className="mt-5 space-y-4 text-sm text-blue-100">
            <li className="flex items-center gap-3">
              <Phone size={17} className="shrink-0" />
              <a
                href="tel:+2349031836785"
                className="transition hover:text-white"
              >
                +234 903 183 6785
              </a>
            </li>

            <li className="flex items-center gap-3">
              <Mail size={17} className="shrink-0" />
              <span>Habby Cakes and Surprise</span>
            </li>

            <li className="flex items-start gap-3">
              <MapPin size={17} className="mt-1 shrink-0" />
              <span>
                Wuraola area beside Abegi house, off campus, Osun State,
                Iree/Osogbo, Nigeria.
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-7xl border-t border-white/20 pt-5 text-center text-xs text-blue-100">
        © {new Date().getFullYear()} Habby Cakes & Surprise. All rights
        reserved.
      </div>
    </footer>
  );
};

export default Footer;
