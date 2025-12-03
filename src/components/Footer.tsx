// components/Footer.tsx
import { useState, useEffect } from "react";
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  ArrowRight,
} from "lucide-react";

import { contactInfoApi } from "../api/contactInfoApi";
import { ContactInfo } from "../api/models/contactInfo.model";

const Footer = () => {
  const [contactInfo, setContactInfo] = useState<{
    phones: ContactInfo[];
    emails: ContactInfo[];
  }>({ phones: [], emails: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadContacts = async () => {
      try {
        const { data } = await contactInfoApi.getAll();

        const active = data.filter((c) => c.is_active);

        const phones = active
          .filter((c) => c.contact_type === "phone")
          .sort((a, b) => Number(b.is_primary) - Number(a.is_primary));

        const emails = active
          .filter((c) => c.contact_type === "email")
          .sort((a, b) => Number(b.is_primary) - Number(a.is_primary));

        setContactInfo({ phones, emails });
      } catch (err) {
        console.error("Failed to fetch contact info:", err);
      } finally {
        setLoading(false);
      }
    };

    loadContacts();
  }, []);

  const quickLinks = [
    { name: "About Us", href: "/about" },
    { name: "Projects", href: "/projects" },
    { name: "FAQ", href: "/faq" },
    { name: "Contact", href: "/contact" },
  ];

  const legalLinks = [
    { name: "Privacy Policy", href: "/privacy-policy" },
    { name: "Terms & Conditions", href: "/terms" },
    { name: "Refund Policy", href: "/refund-policy" },
  ];

  return (
    <footer className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      {/* Wave Decoration */}
      <div className="absolute top-0 left-0 w-full overflow-hidden leading-none">
        <svg className="relative block w-full h-16" viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path
            d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"
            className="fill-white"
          ></path>
        </svg>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* 1. Brand & Social */}
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/25">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <span className="text-2xl font-bold">
                Ramya <span className="text-primary">Constructions</span>
              </span>
            </div>
            <p className="text-gray-300 leading-relaxed mb-6">
              Redefining modern infrastructure and investment opportunities in
              Hyderabad with excellence and integrity.
            </p>
            <div className="flex space-x-3">
              {[
                { icon: Facebook, href: "#" },
                { icon: Twitter, href: "#" },
                { icon: Linkedin, href: "#" },
                { icon: Instagram, href: "#" },
              ].map((s, i) => (
                <a
                  key={i}
                  href={s.href}
                  className="w-11 h-11 bg-white/10 hover:bg-primary rounded-xl flex items-center justify-center transition-all duration-300 group border border-white/10 hover:border-primary"
                >
                  <s.icon className="w-5 h-5 text-gray-300 group-hover:text-white transition-colors duration-300" />
                </a>
              ))}
            </div>
          </div>

          {/* 2. Company Info */}
          <div>
            <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wide flex items-center">
              <span className="w-8 h-0.5 bg-primary mr-3"></span>
              Company Details
            </h3>
            <div className="text-gray-300 text-sm space-y-2">
              <p className="font-semibold text-white">Ramya Constructions Ltd.</p>
              <p>CIN: U45200AP1992PLC014532</p>
              <p>Incorporated: 17th Dec 1992</p>
              <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-lg px-3 py-1.5 mt-3">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <p className="text-primary font-medium text-xs">RERA Approved</p>
              </div>
            </div>
          </div>

          {/* 3. Quick Links + Policies */}
          <div>
            <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wide flex items-center">
              <span className="w-8 h-0.5 bg-primary mr-3"></span>
              Quick Links
            </h3>
            <ul className="space-y-3 text-sm text-gray-300">
              {quickLinks.map((link, i) => (
                <li key={i}>
                  <a
                    href={link.href}
                    className="hover:text-primary transition-colors flex items-center group"
                  >
                    <ArrowRight className="w-4 h-4 mr-2 opacity-0 -ml-6 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-primary" />
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wide flex items-center">
                <span className="w-8 h-0.5 bg-primary mr-3"></span>
                Policies
              </h3>
              <ul className="space-y-3 text-sm text-gray-300">
                {legalLinks.map((link, i) => (
                  <li key={i}>
                    <a
                      href={link.href}
                      className="hover:text-primary transition-colors flex items-center group"
                    >
                      <ArrowRight className="w-4 h-4 mr-2 opacity-0 -ml-6 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-primary" />
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 4. Contact Info */}
          <div>
            <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wide flex items-center">
              <span className="w-8 h-0.5 bg-primary mr-3"></span>
              Contact
            </h3>
            {loading ? (
              <p className="text-gray-400 text-sm">Loading contact info…</p>
            ) : (
              <div className="space-y-4 text-sm text-gray-300">
                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                  <p>
                    Kapil Towers, Survey 115/1, ISB Rd, Financial District, Gachibowli, Hyderabad,
                    Telangana - 500032
                  </p>
                </div>

                {/* Phones */}
                {contactInfo.phones.length > 0 ? (
                  <div className="space-y-2">
                    {contactInfo.phones.map((p) => (
                      <a
                        key={p.id}
                        href={`tel:${p.contact_value}`}
                        className="flex items-center space-x-3 hover:text-primary transition-colors group"
                      >
                        <Phone className="w-5 h-5 text-primary flex-shrink-0" />
                        <span>{p.contact_value}</span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No phone numbers available</p>
                )}

                {/* Emails */}
                {contactInfo.emails.length > 0 ? (
                  <div className="space-y-2">
                    {contactInfo.emails.map((e) => (
                      <a
                        key={e.id}
                        href={`mailto:${e.contact_value}`}
                        className="flex items-center space-x-3 hover:text-primary transition-colors group"
                      >
                        <Mail className="w-5 h-5 text-primary flex-shrink-0" />
                        <span className="break-all">{e.contact_value}</span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No emails available</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-white/10 bg-black/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
            <div className="text-center md:text-left mb-3 md:mb-0">
              <p>© 2024 Ramya Constructions Ltd. All rights reserved.</p>
            </div>

            <div className="flex space-x-6 text-sm">
              <a
                href="/privacy-policy"
                className="hover:text-primary transition-colors duration-200"
              >
                Privacy
              </a>
              <a href="/terms" className="hover:text-primary transition-colors duration-200">
                Terms
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;