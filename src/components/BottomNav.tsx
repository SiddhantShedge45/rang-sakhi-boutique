import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Store, LayoutGrid, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";

const ITEMS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/shop", label: "Shop", icon: Store },
  { to: "/shop", label: "Categories", icon: LayoutGrid, hash: "categories" },
  { to: "/cart", label: "Cart", icon: ShoppingBag },
] as const;

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { count } = useCart();

  return (
    <nav
      aria-label="Bottom"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/97 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-4">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const hash = "hash" in item ? item.hash : undefined;
          const active = pathname === item.to && !hash;
          return (
            <li key={item.label}>
              <Link
                to={item.to}
                {...(hash ? { hash } : {})}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] transition-colors ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >

                <span className="relative">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {item.label === "Cart" && count > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-saffron px-1 text-[10px] font-bold text-saffron-foreground">
                      {count > 99 ? "99+" : count}
                    </span>
                  )}
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
