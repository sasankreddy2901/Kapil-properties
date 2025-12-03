import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import logo from "@/assets/kapil group.png";
import {
  Menu,
  X,
  LayoutGrid,
  Building,
  Building2,
  UserRound,
  MessageSquareText,
  LogIn,
  LogOut,
  User,
  Briefcase,
  PieChart,
  FileText,
  ChevronDown
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPortfolioOpen, setIsPortfolioOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuth();

  // Check if we are on the home page
  const isHomePage = location.pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const publicNavItems = [
    { name: "Home", href: "/", icon: LayoutGrid },
    { name: "Projects", href: "/projects", icon: Building },
    { name: "About", href: "/about", icon: Building2 },
    { name: "Agents", href: "/agents", icon: UserRound },
    { name: "Contact", href: "/contact", icon: MessageSquareText },
  ];

  const portfolioItems = [
    { name: "My Units", href: "/my-units", icon: Building },
    { name: "Investment Tracker", href: "/sip", icon: PieChart },
    { name: "Agreements", href: "/agreements", icon: FileText },
  ];

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    setIsPortfolioOpen(false);
  };

  const handlePortfolioItemClick = () => {
    setIsPortfolioOpen(false);
    setIsMenuOpen(false);
  };

  const isPortfolioActive = portfolioItems.some(item => location.pathname === item.href);

  // Logic for navbar appearance:
  // If NOT home page -> Always white background, dark text (looks like scrolled state)
  // If Home page -> Transparent initially, White when scrolled

  const showSolidNavbar = !isHomePage || isScrolled || isMenuOpen;

  const navBackgroundClass = showSolidNavbar
    ? "bg-white/95 backdrop-blur-md shadow-sm"
    : "bg-transparent";

  const textColorClass = showSolidNavbar
    ? "text-muted-foreground hover:text-primary"
    : "text-white/90 hover:text-white";

  const activeTextColorClass = showSolidNavbar
    ? "text-primary font-bold"
    : "text-white font-bold";

  const logoTextClass = showSolidNavbar
    ? "text-foreground"
    : "text-white";

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navBackgroundClass}`}>
      <div className="container-professional">
        <div className="flex items-center h-24 gap-6"> {/* Increased height and gap */}
          {/* Logo - Left Side */}
          <Link to="/" className="flex items-center space-x-3 flex-shrink-0 group">
            <div className="bg-white/90 p-1.5 rounded-sm shadow-sm">
              <img
                src={logo}
                alt="Kapil Group Logo"
                className="w-12 h-12 object-contain"
              />
            </div>
            <div className={`flex flex-col ${logoTextClass} transition-colors duration-300`}>
              <span className="text-xl font-bold leading-none tracking-tight font-display">KAPIL</span>
              <span className="text-base font-medium leading-none tracking-wide opacity-90">PROPERTIES</span>
            </div>
          </Link>

          {/* Desktop Navigation - Center */}
          <div className="hidden lg:flex items-center space-x-2 flex-1 justify-center">
            {publicNavItems.map((item) => {
              const isActive = location.pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-4 py-2.5 rounded-lg text-base font-medium transition-all duration-200 ${isActive
                    ? activeTextColorClass
                    : textColorClass
                    }`}
                >
                  <Icon className="w-5 h-5 mr-2.5" /> {/* Increased icon size and margin */}
                  {item.name}
                </Link>
              );
            })}

            {/* Portfolio Dropdown - Only show when authenticated */}
            {isAuthenticated && (
              <div
                className="relative"
                onMouseEnter={() => setIsPortfolioOpen(true)}
                onMouseLeave={() => setIsPortfolioOpen(false)}
              >
                <button
                  className={`flex items-center px-4 py-2.5 rounded-lg text-base font-medium transition-all duration-200 ${isPortfolioActive
                    ? activeTextColorClass
                    : textColorClass
                    }`}
                >
                  <Briefcase className="w-5 h-5 mr-2.5" />
                  Portfolio
                  <ChevronDown className={`w-4 h-4 ml-1 transition-transform duration-200 ${isPortfolioOpen ? 'rotate-180' : ''
                    }`} />
                </button>

                {/* Dropdown Menu */}
                <div
                  className={`absolute top-full left-0 w-56 bg-white rounded-lg shadow-lg border border-border transition-all duration-200 ${isPortfolioOpen
                    ? 'opacity-100 visible translate-y-0'
                    : 'opacity-0 invisible -translate-y-2'
                    }`}
                  style={{
                    marginTop: '0.5rem',
                    transition: 'all 0.2s ease-in-out'
                  }}
                >
                  <div className="py-2">
                    {portfolioItems.map((item) => {
                      const isActive = location.pathname === item.href;
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.name}
                          to={item.href}
                          onClick={() => setIsPortfolioOpen(false)}
                          className={`flex items-center px-5 py-3.5 text-base font-medium transition-all duration-200 ${isActive
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            }`}
                        >
                          <Icon className="w-5 h-5 mr-3" />
                          {item.name}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Auth Section - Right Side */}
          <div className="hidden lg:flex items-center space-x-4 flex-shrink-0">
            {isAuthenticated ? (
              <>
                <div className={`flex items-center px-4 py-2 rounded-lg ${showSolidNavbar ? 'bg-muted' : 'bg-white/10 text-white'}`}>
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center mr-3 ${showSolidNavbar ? 'bg-primary/10' : 'bg-white/20'}`}>
                    <User className={`w-5 h-5 ${showSolidNavbar ? 'text-primary' : 'text-white'}`} />
                  </div>
                  <span className={`text-sm font-medium ${showSolidNavbar ? 'text-foreground' : 'text-white'}`}>
                    <span className={showSolidNavbar ? 'text-primary' : 'text-white font-bold'}>{user?.username}</span>
                  </span>
                </div>
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  size="sm"
                  className={`border-border hover:border-primary/30 ${showSolidNavbar ? 'text-muted-foreground hover:text-foreground' : 'bg-transparent text-white border-white/30 hover:bg-white/10 hover:text-white'}`}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <Link to="/login">
                <Button className="btn-gold shadow-lg px-6 py-5 text-base"> {/* Larger button */}
                  <LogIn className="w-5 h-5 mr-2" />
                  Login
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden ml-auto">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`p-2 rounded-lg transition-colors ${showSolidNavbar ? 'text-muted-foreground hover:text-foreground hover:bg-muted' : 'text-white hover:bg-white/10'}`}
            >
              {isMenuOpen ? (
                <X className="w-7 h-7" />
              ) : (
                <Menu className="w-7 h-7" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-border bg-white/95 backdrop-blur-md shadow-xl absolute left-0 right-0 top-24">
            <div className="px-6 py-8 space-y-3">
              {publicNavItems.map((item) => {
                const isActive = location.pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center px-5 py-4 rounded-lg text-base font-medium transition-all duration-200 ${isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                  >
                    <Icon className="w-5 h-5 mr-4" />
                    {item.name}
                  </Link>
                );
              })}

              {/* Mobile Portfolio Section */}
              {isAuthenticated && (
                <div>
                  <button
                    onClick={() => setIsPortfolioOpen(!isPortfolioOpen)}
                    className={`w-full flex items-center justify-between px-5 py-4 rounded-lg text-base font-medium transition-all duration-200 ${isPortfolioActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                  >
                    <div className="flex items-center">
                      <Briefcase className="w-5 h-5 mr-4" />
                      Portfolio
                    </div>
                    <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${isPortfolioOpen ? 'rotate-180' : ''
                      }`} />
                  </button>

                  {isPortfolioOpen && (
                    <div className="ml-6 mt-2 space-y-1">
                      {portfolioItems.map((item) => {
                        const isActive = location.pathname === item.href;
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.name}
                            to={item.href}
                            onClick={handlePortfolioItemClick}
                            className={`flex items-center px-5 py-4 rounded-lg text-base font-medium transition-all duration-200 ${isActive
                              ? "bg-primary/10 text-primary"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted"
                              }`}
                          >
                            <Icon className="w-5 h-5 mr-4" />
                            {item.name}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Mobile Auth */}
              <div className="border-t border-border pt-6 mt-6">
                {isAuthenticated ? (
                  <>
                    <div className="flex items-center px-5 py-4 bg-muted rounded-lg mb-4">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mr-4">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <span className="text-base font-medium text-foreground">
                        Welcome, <span className="text-primary">{user?.username}</span>
                      </span>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left flex items-center px-5 py-4 text-base text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-all duration-200"
                    >
                      <LogOut className="w-5 h-5 mr-4" />
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-center w-full"
                  >
                    <Button className="btn-gold w-full py-6 text-lg">
                      <LogIn className="w-5 h-5 mr-2" />
                      Login
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;