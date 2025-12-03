import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, LogIn, Phone, ChevronDown } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { userApi } from "@/api/userApi";
import logo from "@/assets/kapil group.png";
import buildingImage from "@/assets/luxury-building.jpg";

// Country code data
const COUNTRY_CODES = [
  { code: "IN", name: "India", dialCode: "+91" },
  { code: "US", name: "United States", dialCode: "+1" },
  { code: "GB", name: "United Kingdom", dialCode: "+44" },
  { code: "AE", name: "UAE", dialCode: "+971" },
  { code: "SA", name: "Saudi Arabia", dialCode: "+966" },
  { code: "QA", name: "Qatar", dialCode: "+974" },
  { code: "KW", name: "Kuwait", dialCode: "+965" },
  { code: "BH", name: "Bahrain", dialCode: "+973" },
  { code: "OM", name: "Oman", dialCode: "+968" },
  { code: "SG", name: "Singapore", dialCode: "+65" },
  { code: "MY", name: "Malaysia", dialCode: "+60" },
  { code: "CA", name: "Canada", dialCode: "+1" },
  { code: "AU", name: "Australia", dialCode: "+61" },
];

const Login = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtpField, setShowOtpField] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_CODES[0]); // Default to India
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/projects");
    }
  }, [isAuthenticated, navigate]);

  // Validate phone number (only digits, length varies by country)
  const validatePhoneNumber = (phone: string) => {
    const digitsOnly = phone.replace(/\D/g, '');
    // Basic validation - at least 6 digits for phone numbers
    return digitsOnly.length >= 6 && digitsOnly.length <= 15;
  };

  const validateOtp = (otp: string) => /^\d{6}$/.test(otp);

  // Get full phone number with country code
  const getFullPhoneNumber = () => {
    const digitsOnly = phoneNumber.replace(/\D/g, '');
    return selectedCountry.dialCode + digitsOnly;
  };

  const handleSendOtp = async () => {
    const digitsOnly = phoneNumber.replace(/\D/g, '');

    if (!digitsOnly) {
      toast({ title: "Error", description: "Please enter your phone number", variant: "destructive" });
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      toast({ title: "Error", description: "Please enter a valid phone number", variant: "destructive" });
      return;
    }

    setError("");
    setSuccess("");
    setOtpLoading(true);

    try {
      const fullPhoneNumber = getFullPhoneNumber();
      const response = await userApi.sendOtp({ phone_no: fullPhoneNumber });
      const data = response.data;

      if (data.status === "success") {
        setSuccess(data.message || "OTP sent successfully");
        setShowOtpField(true);
        setOtp("");
        toast({ title: "Success", description: data.message || "OTP sent successfully" });
      } else {
        const errorMsg = data.message || "Failed to send OTP";
        setError(errorMsg);
        toast({ title: "Error", description: errorMsg, variant: "destructive" });
      }
    } catch (err: any) {
      // Properly extract error message from backend
      const backendMessage = err.response?.data?.message || "Failed to send OTP. Please check your connection.";
      setError(backendMessage);
      toast({ title: "Error", description: backendMessage, variant: "destructive" });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateOtp(otp)) {
      toast({ title: "Error", description: "Please enter a valid 6-digit OTP", variant: "destructive" });
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const fullPhoneNumber = getFullPhoneNumber();
      const response = await userApi.login({ phone_no: fullPhoneNumber, otp });
      const data = response.data;

      if (data.token) {
        login(data.token, { username: data.name });
        toast({ title: "Success", description: data.message || "Login successful" });
        setTimeout(() => navigate("/projects"), 500);
      } else {
        const errMsg = data.message || "Login failed. Try resending the OTP.";
        setError(errMsg);
        toast({ title: "Error", description: errMsg, variant: "destructive" });
      }
    } catch (err: any) {
      // Properly extract error message from backend
      const backendMessage = err.response?.data?.message || "Login failed. Please check your connection.";

      // Handle specific backend error messages
      if (backendMessage === "User not found. Please register") {
        setError("User not found. Please register first.");
        toast({
          title: "User Not Found",
          description: "This phone number is not registered. Please create an account first.",
          variant: "destructive"
        });
      } else if (backendMessage === "Invalid or expired OTP") {
        setError("Invalid or expired OTP. Please request a new OTP.");
        toast({
          title: "Invalid OTP",
          description: "The OTP you entered is invalid or has expired. Please request a new one.",
          variant: "destructive"
        });
      } else {
        setError(backendMessage);
        toast({ title: "Error", description: backendMessage, variant: "destructive" });
      }
    } finally {
      setLoading(false);
    }
  };

  // Format phone number with spaces for better readability
  const formatPhoneNumber = (value: string) => {
    const digitsOnly = value.replace(/\D/g, '');
    if (digitsOnly.length <= 3) return digitsOnly;
    if (digitsOnly.length <= 6) return `${digitsOnly.slice(0, 3)} ${digitsOnly.slice(3)}`;
    return `${digitsOnly.slice(0, 3)} ${digitsOnly.slice(3, 6)} ${digitsOnly.slice(6, 10)}`;
  };

  const handlePhoneNumberChange = (value: string) => {
    const formatted = formatPhoneNumber(value);
    setPhoneNumber(formatted);
  };

  const handleCountrySelect = (country: typeof COUNTRY_CODES[0]) => {
    // If OTP field is showing and country changes, reset OTP state
    if (showOtpField && country.code !== selectedCountry.code) {
      setShowOtpField(false);
      setOtp("");
      setSuccess("");
    }
    setSelectedCountry(country);
    setShowCountryDropdown(false);
  };

  // Reset OTP state when phone number changes during OTP phase
  const handlePhoneNumberChangeWithReset = (value: string) => {
    const formatted = formatPhoneNumber(value);

    // If OTP field is showing and phone number actually changes, reset OTP state
    if (showOtpField && formatted !== phoneNumber) {
      setShowOtpField(false);
      setOtp("");
      setSuccess("");
    }

    setPhoneNumber(formatted);
  };

  const handleResetOtpProcess = () => {
    setShowOtpField(false);
    setOtp("");
    setSuccess("");
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Side - Branding & Image */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-black">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-black/90 z-10" />
        <img
          src={buildingImage}
          alt="Luxury Building"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        <div className="relative z-20 flex flex-col justify-between p-12 h-full text-white">
          <div className="flex items-center space-x-3">
            <div className="bg-white/90 p-2 rounded-sm shadow-sm">
              <img
                src={logo}
                alt="Kapil Group Logo"
                className="w-10 h-10 object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold leading-none tracking-tight font-display">KAPIL</span>
              <span className="text-sm font-medium leading-none tracking-wide opacity-90">PROPERTIES</span>
            </div>
          </div>

          <div className="space-y-6">
            <h1 className="text-5xl font-bold leading-tight font-display">
              Invest in your <br />
              <span className="text-primary-foreground">Future Today</span>
            </h1>
            <p className="text-lg text-white/80 max-w-md leading-relaxed">
              Access your premium real estate portfolio, track investments, and discover new opportunities with Kapil Properties.
            </p>
          </div>

          <div className="text-sm text-white/50">
            © {new Date().getFullYear()} Kapil Properties. All rights reserved.
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center p-8 md:p-12 lg:p-24 bg-background">
        <div className="max-w-md w-full mx-auto space-y-8">
          <div className="space-y-2">
            <Link
              to="/"
              className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Welcome Back</h2>
            <p className="text-muted-foreground">
              Please enter your details to sign in to your account
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <Alert className="border-red-200 bg-red-50">
                <AlertDescription className="text-red-700">
                  {error}
                  {error === "User not found. Please register first." && (
                    <div className="mt-2">
                      <Link
                        to="/register"
                        className="text-primary hover:underline font-medium"
                      >
                        Create an account here
                      </Link>
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            )}
            {success && (
              <Alert className="border-green-200 bg-green-50">
                <AlertDescription className="text-green-700">{success}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="phoneNumber" className="text-foreground font-medium">
                Phone Number
              </Label>
              <div className="flex gap-3">
                {/* Country Code Dropdown */}
                <div className="relative">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-24 justify-between bg-background border-input hover:bg-accent h-11"
                    onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                  >
                    <span className="text-sm font-medium">{selectedCountry.dialCode}</span>
                    <ChevronDown className="w-4 h-4 opacity-50" />
                  </Button>

                  {showCountryDropdown && (
                    <div className="absolute top-full left-0 mt-1 w-56 max-h-60 overflow-y-auto bg-popover border border-border rounded-md shadow-lg z-30">
                      {COUNTRY_CODES.map((country) => (
                        <button
                          key={country.code}
                          type="button"
                          className={`w-full text-left px-4 py-2.5 text-sm hover:bg-accent transition-colors flex items-center justify-between ${selectedCountry.code === country.code ? 'bg-primary/10 text-primary' : 'text-popover-foreground'
                            }`}
                          onClick={() => handleCountrySelect(country)}
                        >
                          <span className="font-medium">{country.dialCode}</span>
                          <span className="text-muted-foreground">{country.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Phone Number Input */}
                <div className="flex-1">
                  <Input
                    id="phoneNumber"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => handlePhoneNumberChangeWithReset(e.target.value)}
                    placeholder="123 456 7890"
                    required
                    className="h-11 bg-background border-input focus:border-primary focus:ring-primary"
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Selected: {selectedCountry.name}
              </p>
            </div>

            {!showOtpField ? (
              <Button
                type="button"
                onClick={handleSendOtp}
                disabled={otpLoading || !phoneNumber.trim()}
                className="w-full h-11 text-base font-medium bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300"
              >
                {otpLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Sending OTP...
                  </div>
                ) : (
                  <>
                    <Phone className="w-4 h-4 mr-2" />
                    Send OTP
                  </>
                )}
              </Button>
            ) : (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="otp" className="text-foreground font-medium">Enter OTP</Label>
                    <button
                      type="button"
                      onClick={handleResetOtpProcess}
                      className="text-xs text-primary hover:underline font-medium"
                    >
                      Change number?
                    </button>
                  </div>
                  <Input
                    id="otp"
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    required
                    maxLength={6}
                    className="h-11 bg-background border-input focus:border-primary focus:ring-primary text-center text-lg tracking-widest"
                  />
                </div>

                <div className="space-y-3">
                  <Button
                    type="submit"
                    className="w-full h-11 text-base font-medium bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300"
                    disabled={loading || !otp.trim()}
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Signing in...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <LogIn className="w-4 h-4 mr-2" />
                        Sign In
                      </div>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleSendOtp}
                    disabled={otpLoading}
                    className="w-full h-11 text-muted-foreground hover:text-foreground"
                  >
                    {otpLoading ? "Resending..." : "Resend OTP"}
                  </Button>
                </div>
              </div>
            )}
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                New to Kapil Properties?
              </span>
            </div>
          </div>

          <div className="text-center">
            <Link
              to="/register"
              className="inline-flex items-center justify-center w-full h-11 rounded-md border border-input bg-background px-8 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;