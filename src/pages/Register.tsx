import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, UserPlus, Phone, Mail, User, ChevronDown } from "lucide-react";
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

const Register = () => {
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtpField, setShowOtpField] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_CODES[0]); // Default to India
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Validate phone number (only digits, length varies by country)
  const validatePhoneNumber = (phone: string) => {
    const digitsOnly = phone.replace(/\D/g, '');
    return digitsOnly.length >= 6 && digitsOnly.length <= 15;
  };

  // Get full phone number with country code
  const getFullPhoneNumber = () => {
    const digitsOnly = phoneNumber.replace(/\D/g, '');
    return selectedCountry.dialCode + digitsOnly;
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
    if (showOtpField && country.code !== selectedCountry.code) {
      setShowOtpField(false);
      setOtp("");
      setSuccess("");
    }
    setSelectedCountry(country);
    setShowCountryDropdown(false);
  };

  const handleNameChange = (value: string) => {
    if (showOtpField && value !== name) {
      setShowOtpField(false);
      setOtp("");
      setSuccess("");
    }
    setName(value);
  };

  const handleEmailChange = (value: string) => {
    if (showOtpField && value !== email) {
      setShowOtpField(false);
      setOtp("");
      setSuccess("");
    }
    setEmail(value);
  };

  const handlePhoneNumberChangeWithReset = (value: string) => {
    const formatted = formatPhoneNumber(value);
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

  const handleSendOtp = async () => {
    const digitsOnly = phoneNumber.replace(/\D/g, '');

    if (!name || !email || !digitsOnly) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive",
      });
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      toast({
        title: "Error",
        description: "Please enter a valid phone number",
        variant: "destructive",
      });
      return;
    }

    setError("");
    setSuccess("");
    setOtpLoading(true);

    try {
      const fullPhoneNumber = getFullPhoneNumber();
      const response = await userApi.sendOtpNew({ phone_no: fullPhoneNumber });
      const data = response.data;

      if (data.status === "success") {
        setSuccess(data.message);
        setShowOtpField(true);
        toast({ title: "Success", description: data.message });
      } else {
        setError(data.message || "Failed to send OTP");
        toast({
          title: "Error",
          description: data.message || "Failed to send OTP",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      const backendMessage = err.response?.data?.message || "Failed to send OTP.";
      setError(backendMessage);
      toast({
        title: "Error",
        description: backendMessage,
        variant: "destructive",
      });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const fullPhoneNumber = getFullPhoneNumber();
      const response = await userApi.register({
        name,
        phone_no: fullPhoneNumber,
        otp,
        email,
      });

      const data = response.data;

      if (data.token) {
        login(data.token, { username: name });
        setSuccess(data.message || "Registration successful");
        toast({ title: "Success", description: data.message });
        setTimeout(() => navigate("/projects"), 500);
      } else {
        setError(data.message || "Registration failed. Please try again.");
        toast({
          title: "Error",
          description: data.message || "Registration failed.",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      const backendMessage = err.response?.data?.message || "Registration failed.";

      if (backendMessage === "User already exists. Please login") {
        setError("User already exists. Please login instead.");
        toast({
          title: "User Exists",
          description: "This phone number is already registered. Please login to your account.",
          variant: "destructive",
        });
      } else if (backendMessage === "Invalid or expired OTP") {
        setError("Invalid or expired OTP. Please request a new OTP.");
        toast({
          title: "Invalid OTP",
          description: "The OTP you entered is invalid or has expired. Please request a new one.",
          variant: "destructive",
        });
      } else {
        setError(backendMessage);
        toast({
          title: "Error",
          description: backendMessage,
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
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
              Join our Exclusive <br />
              <span className="text-primary-foreground">Investor Community</span>
            </h1>
            <p className="text-lg text-white/80 max-w-md leading-relaxed">
              Create an account to start your journey with premium real estate investments and personalized portfolio management.
            </p>
          </div>

          <div className="text-sm text-white/50">
            © {new Date().getFullYear()} Kapil Properties. All rights reserved.
          </div>
        </div>
      </div>

      {/* Right Side - Register Form */}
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
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Create Account</h2>
            <p className="text-muted-foreground">
              Enter your details to create your investor account
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">
            {error && (
              <Alert className="border-red-200 bg-red-50">
                <AlertDescription className="text-red-700">
                  {error}
                  {error === "User already exists. Please login instead." && (
                    <div className="mt-2">
                      <Link
                        to="/login"
                        className="text-primary hover:underline font-medium"
                      >
                        Login to your account here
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

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground font-medium">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  className="pl-10 h-11 bg-background border-input focus:border-primary focus:ring-primary"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground font-medium">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="text"
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="pl-10 h-11 bg-background border-input focus:border-primary focus:ring-primary"
                />
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phoneNumber" className="text-foreground font-medium">Phone Number</Label>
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
                <div className="relative flex-1">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="phoneNumber"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => handlePhoneNumberChangeWithReset(e.target.value)}
                    placeholder="123 456 7890"
                    required
                    className="pl-10 h-11 bg-background border-input focus:border-primary focus:ring-primary"
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Selected: {selectedCountry.name}
              </p>
            </div>

            {/* OTP */}
            {showOtpField ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="otp" className="text-foreground font-medium">Enter OTP</Label>
                    <button
                      type="button"
                      onClick={handleResetOtpProcess}
                      className="text-xs text-primary hover:underline font-medium"
                    >
                      Change details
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
                        Creating Account...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <UserPlus className="w-4 h-4 mr-2" />
                        Create Account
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
            ) : (
              <Button
                type="button"
                onClick={handleSendOtp}
                disabled={otpLoading || !name || !email || !phoneNumber.trim()}
                className="w-full h-11 text-base font-medium bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-300 mt-2"
              >
                {otpLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Sending OTP...
                  </div>
                ) : (
                  "Send OTP"
                )}
              </Button>
            )}
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Already have an account?
              </span>
            </div>
          </div>

          <div className="text-center">
            <Link
              to="/login"
              className="inline-flex items-center justify-center w-full h-11 rounded-md border border-input bg-background px-8 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Login here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;