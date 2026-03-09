'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu,
  X,
  User,
  Heart,
  ShoppingCart,
  Bell,
  LogOut,
  Sun,
  Moon,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser } from '@/lib/UserContext';
import { AuthModal } from '@/components/AuthModal';
import { NovaCoinPill } from '@/components/NovaCoinPill';

interface HeaderProps {
  onOpenCart?: () => void;
  onOpenWishlist?: () => void;
  onOpenAlerts?: () => void;
}

export function Header({ onOpenCart, onOpenWishlist, onOpenAlerts }: HeaderProps) {
  const { state, logout } = useUser();
  const pathname = usePathname();
  const router = useRouter();

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('theme') === 'dark' || document.documentElement.classList.contains('dark');
  });

  const cartCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = state.wishlist.length;
  const alertsCount = state.priceAlerts.filter(a => !a.triggered).length;

  const mobileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  // close mobile when route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const navItems: { name: string; href: string }[] = [];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname?.startsWith(href);
  };


  return (
    <>
      <header className={`sticky top-0 z-50 transition-shadow duration-200 ${scrolled ? 'shadow-md' : ''}`}>
        <div className="backdrop-blur bg-gradient-to-r from-white/60 via-white/40 to-white/30 dark:from-[#0b1221]/80 dark:via-[#071029]/70 dark:to-[#02040a]/60 border-b">
          <div className="container mx-auto flex items-center gap-4 h-16 px-4">
            {/* LEFT: Logo */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="h-6 w-6" />
              </button>

              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-rose-500 flex items-center justify-center text-white font-bold">
                  NM
                </div>
                <div className="hidden sm:block">
                  <span className="text-lg font-semibold">NovaMart</span>
                </div>
              </div>
            </div>

            {/* CENTER: Nav */}
            <nav className="hidden md:flex items-center gap-6 flex-1 justify-center">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-2 py-1 text-sm font-medium rounded-md transition-colors ${isActive(item.href) ? 'text-primary underline underline-offset-8' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            {/* RIGHT: Search + Actions */}
            <div className="flex items-center gap-3 ml-auto min-w-0">
  
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsDark(!isDark)}
                  className="p-2 rounded-lg hover:bg-muted transition-colors"
                  aria-label="Toggle theme"
                >
                  {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </button>

                {/* Wishlist */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onOpenWishlist}
                  className="relative hidden sm:inline-flex"
                >
                  <Heart className="h-5 w-5" />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </Button>

                {/* Cart */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onOpenCart}
                  className="relative"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Button>

                {/* Price Alerts */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onOpenAlerts}
                  className="relative"
                >
                  <Bell className="h-5 w-5" />
                  {alertsCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                      {alertsCount}
                    </span>
                  )}
                </Button>

                {/* NovaCoin Pill + Auth */}
                {state.user && <NovaCoinPill />}

                {state.user ? (
                  <div className="relative">
                    <Button
                      variant="ghost"
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      className="flex items-center gap-2"
                    >
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                      <span className="hidden sm:inline text-sm font-medium">{state.user.name}</span>
                      <ChevronDown className="h-4 w-4" />
                    </Button>

                    {showUserMenu && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                        <div className="absolute right-0 top-full mt-2 w-56 bg-card rounded-xl shadow-xl border z-50 animate-slide-up">
                          <div className="p-4 border-b">
                            <p className="font-medium text-sm">{state.user.name}</p>
                            <p className="text-xs text-muted-foreground">{state.user.email}</p>
                          </div>
                          <div className="p-2 space-y-1">
                            <Link href="/profile" className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-left text-sm">Profile</Link>
                            <Link href="/orders" className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-left text-sm">Orders</Link>
                            <Link href="/wallet" className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-left text-sm">Wallet</Link>
                            <button onClick={() => { logout(); setShowUserMenu(false); }} className="w-full text-left px-3 py-2 rounded-lg hover:bg-muted text-sm text-destructive">Sign Out</button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="hidden sm:flex items-center gap-2">
                    <Button variant="ghost" onClick={() => setShowAuthModal(true)}>Login</Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-60">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div ref={mobileRef} className="absolute left-0 top-0 h-full w-80 bg-card shadow-xl p-4 animate-slide-in">
            <div className="flex items-center justify-between">
              <Link href="/" className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-white font-bold">NM</div>
                <span className="font-semibold">NovaMart</span>
              </Link>
              <button onClick={() => setMobileOpen(false)} className="p-2 rounded-md hover:bg-muted"><X className="h-5 w-5" /></button>
            </div>

            <nav className="mt-6 space-y-1">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className={`block px-3 py-2 rounded-md ${isActive(item.href) ? 'bg-muted' : 'hover:bg-muted'}`}>{item.name}</Link>
              ))}
            </nav>

            {/* search removed per request */}

            <div className="mt-6 space-y-2">
              {state.user ? (
                <>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center"><User className="h-5 w-5 text-primary" /></div>
                    <div>
                      <div className="font-medium">{state.user.name}</div>
                      <div className="text-xs text-muted-foreground">{state.user.email}</div>
                    </div>
                  </div>
                  <Link href="/wallet" className="block px-3 py-2 rounded-md hover:bg-muted">Wallet</Link>
                  <button onClick={() => { logout(); setMobileOpen(false); }} className="w-full text-left px-3 py-2 rounded-md hover:bg-muted text-destructive">Sign Out</button>
                </>
              ) : (
                <div className="flex gap-2">
                  <Button onClick={() => { setShowAuthModal(true); setMobileOpen(false); }}>Login</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </>
  );
}
