import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Instagram, Mail, MessageCircle, Phone } from "lucide-react";
import { SiteHeader } from "./SiteHeader";
import { BottomNav } from "./BottomNav";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import { SITE } from "@/lib/site";

function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-primary text-primary-foreground">
      <div className="container-page grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h2 className="font-display text-xl">Rang Sakhi</h2>
          <p className="mt-2 max-w-xs text-sm text-primary-foreground/75">
            A family-run creative business — handmade traditional products, Goan dresses and custom
            blouse stitching.
          </p>
        </div>
        <nav aria-label="Quick links">
          <h3 className="text-sm font-semibold tracking-widest uppercase">Quick Links</h3>
          <ul className="mt-3 space-y-2 text-sm text-primary-foreground/80">
            <li>
              <Link to="/shop" className="hover:text-gold">
                Shop
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-gold">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-gold">
                Contact
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-gold">
                Cart
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Categories">
          <h3 className="text-sm font-semibold tracking-widest uppercase">Categories</h3>
          <ul className="mt-3 space-y-2 text-sm text-primary-foreground/80">
            <li>
              <Link to="/rang-sakhi" className="hover:text-gold">
                Rang Sakhi
              </Link>
            </li>
            {/* Future customer categories can be restored here when they launch. */}
            {/* <li>
              <Link to="/goan-dresses" className="hover:text-gold">
                Goan Dresses
              </Link>
            </li> */}
            {/* <li>
              <Link to="/blouse-stitching" className="hover:text-gold">
                Blouse Stitching
              </Link>
            </li> */}
          </ul>
        </nav>
        <div>
          <h3 className="text-sm font-semibold tracking-widest uppercase">Contact</h3>
          <ul className="mt-3 space-y-3 text-sm text-primary-foreground/80">
            <li>
              <a href={SITE.phoneHref} className="flex items-center gap-2 hover:text-gold">
                <Phone className="h-4 w-4" aria-hidden="true" /> {SITE.phone}
              </a>
            </li>
            <li>
              <a
                href={SITE.whatsappUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center gap-2 hover:text-gold"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
              </a>
            </li>
            <li>
              <a
                href={SITE.instagramUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center gap-2 hover:text-gold"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" /> {SITE.instagramHandle}
              </a>
            </li>
            <li>
              <Link to="/contact" className="flex items-center gap-2 hover:text-gold">
                <Mail className="h-4 w-4" aria-hidden="true" /> Email us
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-foreground/15 py-4 text-center text-xs text-primary-foreground/65">
        © {new Date().getFullYear()} Rang Sakhi. Made with love.
      </div>
    </footer>
  );
}

export function Layout({
  children,
  stickyBar = false,
  hideFooter = false,
}: {
  children: ReactNode;
  stickyBar?: boolean;
  hideFooter?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className={`flex-1 ${stickyBar ? "pb-44" : "pb-24"} md:pb-0`}>{children}</main>
      {!hideFooter && <Footer />}
      <BottomNav />
      <FloatingWhatsApp raised={stickyBar} />
    </div>
  );
}
