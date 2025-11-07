import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { isAuthenticated, role } = user;
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  var userId = 0;
  if (isAuthenticated) {
    userId = localStorage.getItem("userId");
  }

  const getNavLinks = () => {
    // Unauthenticated user links
    if (!isAuthenticated) {
      return [
        { to: "/", label: "Home" },
        { to: "/signup", label: "Signup" },
        { to: "/login", label: "Login" },
      ];
    }

    // User links
    if (role === "User") {
      return [
        { to: "/", label: "Home" },
        { to: "/bookmark", label: "Bookmarks" },
        { to: `/cart/${userId}`, label: "Cart" },
        { to: "/order", label: "My Orders" },
        { label: "Logout", onClick: logout },
      ];
    }

    // Staff and Admin links
    if (role === "SuperAdmin" || role === "Admin") {
      const links = [
        { to: "/books", label: "All Books" },
        { to: "/addBooks", label: "Add Books" },
        { to: "/allOrders", label: "All Orders" },
        { to: "/genres", label: "All Genres" },
        { to: "/authors", label: "All Authors" },
        { to: "/publications", label: "All Publications" },
        { to: "/banners", label: "All Banners" },
        { to: "/discounts", label: "All Discounts" },
        { label: "Logout", onClick: logout },
      ];

      if (role === "SuperAdmin") {
        links.unshift({ to: "/createStaff", label: "Create Staff" });
      }

      return links;
    }

    return [];
  };

  const navLinks = getNavLinks();

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleLinkClick = (link) => {
    // Close mobile menu when link is clicked
    setMobileMenuOpen(false);

    // If link has onClick handler, call it
    if (link.onClick) {
      link.onClick();
    }
  };

  return (
    <nav className="bg-[#7b7fdd] shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-white text-xl font-bold">
              BookStore
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-4">
            {navLinks.map((link, index) => (
              <Link
                key={index}
                to={link.to}
                onClick={() => link.onClick && link.onClick()}
                className={`px-3 py-2 rounded-md text-sm font-medium transition duration-300 ${
                  location.pathname === link.to
                    ? "bg-[#6a6dca] text-white shadow-sm"
                    : "text-white hover:bg-[#6a6dca] hover:shadow-sm"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={toggleMobileMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-white hover:bg-[#6a6dca] focus:outline-none transition duration-300"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              {/* Hamburger icon */}
              <svg
                className={`${mobileMenuOpen ? "hidden" : "block"} h-6 w-6`}
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
              {/* X icon */}
              <svg
                className={`${mobileMenuOpen ? "block" : "hidden"} h-6 w-6`}
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`${
          mobileMenuOpen ? "block" : "hidden"
        } md:hidden bg-[#7b7fdd] border-t border-[#6a6dca]`}
      >
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          {navLinks.map((link, index) => (
            <Link
              key={index}
              to={link.to}
              onClick={() => handleLinkClick(link)}
              className={`block px-3 py-2 rounded-md text-base font-medium transition duration-300 ${
                location.pathname === link.to
                  ? "bg-[#6a6dca] text-white shadow-sm"
                  : "text-white hover:bg-[#6a6dca] hover:shadow-sm"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
