import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, Search, ShoppingBag, Phone, Instagram, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { SITE } from "@/lib/site";
import logo from "@/assets/logo.png";
import { SearchDialog } from "./SearchDialog";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/rang-sakhi", label: "Rang Sakhi" },
  // Future customer categories remain available in their routes, but are currently hidden.
  // { to: "/goan-dresses", label: "Goan Dresses" },
  // { to: "/blouse-stitching", label: "Blouse Stitching" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

function CartBadge() {
  const { count } = useCart();
  if (count === 0) return null;
  return (
    <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-saffron px-1 text-[11px] font-bold text-saffron-foreground">
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { session, profile } = useAuth();
  const firstName = profile?.full_name.trim().split(/\s+/)[0] || "Account";

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="container-page grid h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 md:h-16">
          <Link to="/" className="flex min-w-0 items-center gap-2" aria-label="Rang Sakhi home">
            <img src={logo} alt="" className="h-9 w-9 shrink-0 object-contain md:h-10 md:w-10" />
            <span className="min-w-0">
              <span className="block truncate font-display text-lg leading-none text-primary md:text-xl">
                Rang Sakhi
              </span>
              <span className="hidden text-[11px] tracking-widest text-muted-foreground uppercase sm:block">
                Tradition Made Beautiful
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-1">
            <nav className="mr-2 hidden items-center gap-1 lg:flex" aria-label="Main">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="rounded-md px-3 py-2 text-sm text-foreground/80 transition-colors hover:bg-accent hover:text-primary aria-[current=page]:text-primary aria-[current=page]:font-semibold"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="grid h-11 w-11 place-items-center rounded-full text-foreground transition-colors hover:bg-accent"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>

            <Link
              to="/cart"
              aria-label="View cart"
              className="relative grid h-11 w-11 place-items-center rounded-full text-foreground transition-colors hover:bg-accent"
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              <CartBadge />
            </Link>

            <Link
              to={session ? "/account" : "/auth"}
              search={session ? undefined : { redirect: pathname }}
              className="hidden rounded-md px-3 py-2 text-sm text-foreground/80 transition-colors hover:bg-accent hover:text-primary sm:block"
            >
              {session ? `Hi, ${firstName}` : "Sign in"}
            </Link>

            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open menu"
                  className="grid h-11 w-11 place-items-center rounded-full text-foreground transition-colors hover:bg-accent lg:hidden"
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[85vw] max-w-sm bg-background p-0">
                <SheetHeader className="border-b px-5 py-4">
                  <SheetTitle className="font-display text-xl text-primary">Rang Sakhi</SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col p-2" aria-label="Mobile">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMenuOpen(false)}
                      className={`rounded-lg px-4 py-3.5 text-base transition-colors hover:bg-accent ${
                        pathname === link.to
                          ? "bg-accent font-semibold text-primary"
                          : "text-foreground"
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}
                  <Link
                    to={session ? "/account" : "/auth"}
                    search={session ? undefined : { redirect: pathname }}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-4 py-3.5 text-base text-foreground hover:bg-accent"
                  >
                    {session ? `Hi, ${firstName}` : "Sign in"}
                  </Link>
                  <a
                    href={SITE.instagramUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-center gap-2 rounded-lg px-4 py-3.5 text-base text-foreground hover:bg-accent"
                  >
                    <Instagram className="h-4 w-4" aria-hidden="true" /> Instagram
                  </a>
                </nav>
                <div className="px-5 pt-2">
                  <Button asChild variant="whatsapp" size="lg" className="w-full">
                    <a href={SITE.whatsappUrl} target="_blank" rel="noreferrer noopener">
                      <Phone className="h-4 w-4" aria-hidden="true" /> Chat on WhatsApp
                    </a>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <span className="sr-only">
        <X aria-hidden="true" />
      </span>
    </>
  );
}
