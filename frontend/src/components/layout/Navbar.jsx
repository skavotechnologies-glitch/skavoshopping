import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  Package,
  MapPin,
  LogOut,
  ShieldCheck,
  Crown,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useCartStore } from '../../store/useCartStore';
import { useWishlistStore } from '../../store/useWishlistStore';
import { categoryApi } from '../../services/api';
import { AnimatePresence, motion } from 'framer-motion';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [categoriesDropdownOpen, setCategoriesDropdownOpen] = useState(false);
  const [categories, setCategories] = useState([]);

  const userDropdownRef = useRef(null);
  const categoriesDropdownRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();

  const { user, isAuthenticated, logout } = useAuthStore();
  const { cart, fetchCart } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();

  const cartCount = cart?.items?.reduce((acc, it) => acc + (it.quantity || 1), 0) || 0;
  const wishlistCount = wishlistItems?.length || 0;

  useEffect(() => {
    fetchCart();
    categoryApi
      .getCategories()
      .then((data) => {
        const list = Array.isArray(data) ? data : (Array.isArray(data?.content) ? data.content : []);
        setCategories(list);
      })
      .catch((e) => console.error(e));
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    setCategoriesDropdownOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  // Click outside listener for dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
      if (categoriesDropdownRef.current && !categoriesDropdownRef.current.contains(e.target)) {
        setCategoriesDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setSearchOpen(false);
      setMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Wardrobe Catalog', path: '/shop' },
    { label: 'My Orders', path: '/orders' },
  ];

  return (
    <>
      {/* Luxury Announcement Bar */}
      <div className="bg-stone-950 text-stone-300 text-xs py-2 px-4 border-b border-stone-800 text-center tracking-wide font-medium flex items-center justify-center gap-2">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
        <span>Autumn / Winter '26 Collection Live • Complimentary Doorstep Alterations • Cash on Delivery & Express UPI Available</span>
      </div>

      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-[#FAF9F6]/95 backdrop-blur-md shadow-sm border-b border-stone-200/80'
            : 'bg-[#FAF9F6] border-b border-stone-200/50'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4">
            {/* Brand Logo */}
            <Link to="/" className="flex items-center gap-3 group shrink-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-stone-950 via-stone-900 to-amber-900/60 flex items-center justify-center text-amber-400 shadow-md shadow-stone-950/20 group-hover:scale-105 transition-transform border border-amber-500/20">
                <Crown className="w-5 h-5 fill-amber-400 text-amber-400" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-serif font-black tracking-wider text-stone-950 group-hover:text-amber-800 transition-colors uppercase">
                  AURELIUS <span className="text-amber-700 font-sans font-light text-base tracking-widest">SARTORIAL</span>
                </span>
                <span className="text-[9px] tracking-widest font-semibold text-stone-600 uppercase -mt-0.5 hidden sm:block">
                  Bespoke Menswear
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-7">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.path}
                  className={`text-sm tracking-wide font-medium transition-colors hover:text-amber-700 ${
                    location.pathname === link.path && !location.search
                      ? 'text-amber-800 font-semibold'
                      : 'text-stone-700'
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              {/* Categories Dropdown */}
              <div className="relative" ref={categoriesDropdownRef}>
                <button
                  onClick={() => setCategoriesDropdownOpen(!categoriesDropdownOpen)}
                  className="flex items-center gap-1 text-sm tracking-wide font-medium text-stone-700 hover:text-amber-700 transition-colors py-2"
                >
                  <span>Collections</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      categoriesDropdownOpen ? 'rotate-180 text-amber-700' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {categoriesDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-stone-200 py-3 z-50 grid grid-cols-1 gap-1"
                    >
                      <div className="px-4 py-2 border-b border-stone-100">
                        <p className="text-xs font-semibold text-stone-600 uppercase tracking-wider">
                          Sartorial Collections
                        </p>
                      </div>
                      <div className="max-h-80 overflow-y-auto px-2 py-1">
                        {categories.map((cat) => (
                          <Link
                            key={cat.id}
                            to={`/shop?category=${cat.slug}`}
                            onClick={() => setCategoriesDropdownOpen(false)}
                            className="flex items-center justify-between px-3 py-2 rounded-xl text-sm text-stone-700 hover:bg-stone-50 hover:text-amber-800 transition-colors"
                          >
                            <span className="font-medium">{cat.name}</span>
                            <span className="text-xs bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full">
                              {cat.productCount || 8}+
                            </span>
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </nav>

            {/* Desktop Search Bar */}
            <div className="hidden md:flex flex-1 max-w-xs lg:max-w-sm">
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <input
                  type="text"
                  placeholder="Search blazers, linen shirts, trousers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-stone-100/90 border border-stone-200/60 text-sm text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-stone-900/40 focus:ring-2 focus:ring-stone-900/10 focus:outline-none transition-all"
                />
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs"
                  >
                    Clear
                  </button>
                )}
              </form>
            </div>

            {/* User Actions: Search (Mobile), Wishlist, Cart, Profile */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Mobile Search Toggle */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2.5 rounded-xl text-stone-700 hover:text-stone-950 hover:bg-stone-100 md:hidden transition-colors"
                aria-label="Open search dialog"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Wishlist Link */}
              <Link
                to="/wishlist"
                className="relative p-2.5 rounded-xl text-stone-700 hover:text-stone-950 hover:bg-stone-100 transition-colors"
                aria-label="View saved wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 w-5 h-5 bg-stone-900 text-amber-300 text-[11px] font-bold rounded-full flex items-center justify-center shadow-sm">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Shopping Bag / Cart */}
              <Link
                to="/cart"
                className="relative p-2.5 rounded-xl text-stone-800 hover:text-stone-950 hover:bg-stone-100 transition-colors"
                aria-label="View shopping bag"
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 w-5 h-5 bg-stone-950 text-white text-[11px] font-bold rounded-full flex items-center justify-center shadow-md animate-scale">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* User Profile / Auth */}
              <div className="relative" ref={userDropdownRef}>
                {isAuthenticated ? (
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-2 rounded-xl bg-stone-100 hover:bg-stone-200/80 transition-colors text-stone-800 text-sm font-medium"
                  >
                    <div className="w-7 h-7 rounded-lg bg-stone-900 text-amber-300 flex items-center justify-center font-bold text-xs">
                      {user?.fullName?.charAt(0) || 'U'}
                    </div>
                    <span className="hidden sm:inline-block max-w-[100px] truncate">
                      {user?.fullName?.split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-stone-500 hidden sm:block" />
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-950 text-white hover:bg-stone-800 text-sm font-medium shadow-sm transition-all active:scale-95"
                  >
                    <User className="w-4 h-4" />
                    <span className="hidden sm:inline">Sign In</span>
                  </Link>
                )}

                {/* User Dropdown Menu */}
                <AnimatePresence>
                  {isAuthenticated && userDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-stone-100 bg-stone-50/70">
                        <p className="text-sm font-bold text-stone-900 truncate">{user?.fullName}</p>
                        <p className="text-xs text-stone-500 truncate">{user?.email}</p>
                      </div>

                      <div className="p-1">
                        <Link
                          to="/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-stone-700 hover:bg-stone-50 hover:text-stone-950 transition-colors"
                        >
                          <User className="w-4 h-4 text-stone-400" />
                          <span>My Profile</span>
                        </Link>
                        <Link
                          to="/orders"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-stone-700 hover:bg-stone-50 hover:text-stone-950 transition-colors"
                        >
                          <Package className="w-4 h-4 text-stone-400" />
                          <span>My Orders</span>
                        </Link>
                        <Link
                          to="/profile#addresses"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-stone-700 hover:bg-stone-50 hover:text-stone-950 transition-colors"
                        >
                          <MapPin className="w-4 h-4 text-stone-400" />
                          <span>Saved Addresses</span>
                        </Link>
                      </div>

                      <div className="border-t border-stone-100 p-1">
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            logout();
                          }}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4 text-rose-500" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Mobile Hamburger Menu Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2.5 rounded-xl text-stone-700 hover:bg-stone-100 lg:hidden transition-colors"
                aria-label="Toggle navigation drawer"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Search Dropdown Bar */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="md:hidden overflow-hidden pb-4"
              >
                <form onSubmit={handleSearchSubmit} className="relative w-full">
                  <input
                    type="text"
                    placeholder="Search blazers, shirts, boots..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-stone-100 border border-stone-200 text-sm text-stone-900 focus:bg-white focus:border-stone-900 focus:outline-none"
                    autoFocus
                  />
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile Drawer Navigation */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white border-b border-stone-200 overflow-hidden shadow-2xl"
            >
              <div className="px-4 py-6 space-y-5 max-h-[80vh] overflow-y-auto">
                <div className="space-y-1 border-b border-stone-100 pb-4">
                  {navLinks.map((link) => (
                    <Link
                      key={link.label}
                      to={link.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2.5 rounded-xl text-base font-medium text-stone-800 hover:bg-stone-50 hover:text-stone-950 transition-colors"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>

                <div>
                  <p className="px-3 text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2">
                    Sartorial Collections
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/shop?category=${cat.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="px-3 py-2 rounded-xl text-sm font-medium text-stone-700 bg-stone-50 hover:bg-stone-100 hover:text-stone-950 transition-colors"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>

                {!isAuthenticated && (
                  <div className="border-t border-stone-100 pt-4 flex gap-3">
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 text-center py-2.5 rounded-xl font-medium text-stone-800 bg-stone-100 hover:bg-stone-200 text-sm"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 text-center py-2.5 rounded-xl font-medium text-white bg-stone-950 hover:bg-stone-800 text-sm"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

