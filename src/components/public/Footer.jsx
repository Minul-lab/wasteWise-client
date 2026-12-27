import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import Brand from "./Brand";
import FooterCategoryLinks from "./FooterCategoryLinks";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Waste Categories" },
];

const socialLinks = [
  { href: "https://www.facebook.com/", label: "WasteWise on Facebook", Icon: FaFacebookF },
  { href: "https://www.instagram.com/", label: "WasteWise on Instagram", Icon: FaInstagram },
  { href: "https://x.com/", label: "WasteWise on X", Icon: FaXTwitter },
  { href: "https://www.linkedin.com/", label: "WasteWise on LinkedIn", Icon: FaLinkedinIn },
];

const footerLinkClass =
  "text-sm text-[#53665a] transition-colors hover:text-[#064B32] hover:underline";
const footerHeadingClass =
  "mb-3 text-xs font-bold tracking-[0.16em] text-[#064B32] uppercase";

export default function Footer() {
  return (
    <footer className="border-t border-[#dce8df] bg-white">
      <div className="mx-auto max-w-7xl px-5 py-12 lg:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr_1.2fr]">
          <div>
            <Brand />
            <p className="mt-4 max-w-sm text-sm leading-6 text-[#53665a]">
              WasteWise is a smart waste collection and recycling platform that
              connects households and businesses with organized pickups,
              transparent pricing and responsible material recovery.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              {socialLinks.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#dce8df] bg-[#f4f9f3] text-[#064B32] transition hover:border-[#064B32] hover:bg-[#064B32] hover:text-white"
                >
                  <Icon size={15} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Footer quick links">
            <h2 className={footerHeadingClass}>Quick links</h2>
            <ul className="space-y-2.5">
              {quickLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className={footerLinkClass}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer waste categories">
            <h2 className={footerHeadingClass}>Waste categories</h2>
            <ul className="space-y-2.5">
              <FooterCategoryLinks />
            </ul>
          </nav>

          <div>
            <h2 className={footerHeadingClass}>Contact us</h2>
            <ul className="space-y-3 text-sm text-[#53665a]">
              <li className="flex items-start gap-2.5">
                <Mail
                  size={16}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#34744a]"
                />
                <a
                  href="mailto:support@wastewise.com"
                  className="hover:text-[#064B32] hover:underline"
                >
                  support@wastewise.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone
                  size={16}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#34744a]"
                />
                <a
                  href="tel:+8801700000000"
                  className="hover:text-[#064B32] hover:underline"
                >
                  +880 1700-000000
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin
                  size={16}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#34744a]"
                />
                <span>Dhaka, Bangladesh</span>
              </li>
            </ul>
            <p className="mt-4 text-xs leading-5 text-[#66806d]">
              Collection hours: Saturday to Thursday, 8:00 AM - 6:00 PM.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#e3ebe4] pt-6 text-xs text-[#53665a] sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 WasteWise. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link href="/privacy" className="hover:text-[#064B32] hover:underline">
              Privacy Policy
            </Link>
            <span aria-hidden="true">&middot;</span>
            <Link href="/terms" className="hover:text-[#064B32] hover:underline">
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
