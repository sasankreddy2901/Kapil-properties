import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Play, Building2, TrendingUp, Award, Users, MapPin, Phone, Mail, Star, Shield, Zap, Briefcase, ShieldCheck } from "lucide-react";
import Navigation from "@/components/Navigation";
import ProjectCard from "@/components/ProjectCard";
import heroImage from "@/assets/home-hero-1.jpg";
import benefitsImage from "@/assets/home-hero-2.jpg";
import { Link } from "react-router-dom";

import { projectApi } from "@/api/projectApi";
import FAQ from "@/components/FAQ";

const Homepage = () => {
  const [featuredProjects, setFeaturedProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedProjects();
  }, []);

  const fetchFeaturedProjects = async () => {
    try {
      const response = await projectApi.list({ page: 1, limit: 3 });
      const data = response.data;

      const formattedProjects = data.projects.map((project: any) => ({
        ...project,
        status: formatStatus(project.status),
        type: project.property_type.charAt(0).toUpperCase() + project.property_type.slice(1),
        price: `₹${(project.base_price / 100000).toFixed(0)} Lakhs`,
        area: project.available_units + " Sq.ft" || "N/A",
        image: project.gallery_images?.[0] || null,
        priceRange: getPriceRange(project.base_price),
        description: project.description || "Premium property investment opportunity",
      }));

      setFeaturedProjects(formattedProjects);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setLoading(false);
    }
  };

  const formatStatus = (status: string): "Available" | "Sold Out" | "Coming Soon" => {
    if (status === "available") return "Available";
    if (status === "sold_out") return "Sold Out";
    if (status === "coming_soon") return "Coming Soon";
    return "Available";
  };

  const getPriceRange = (basePrice: number): string => {
    const lakhs = basePrice / 100000;
    if (lakhs <= 20) return "15-20";
    if (lakhs <= 70) return "60-70";
    if (lakhs <= 80) return "70-80";
    if (lakhs <= 90) return "80-90";
    if (lakhs <= 100) return "90-100";
    return "100+";
  };

  const stats = [
    { number: "500+", label: "Happy Investors", icon: Users },
    { number: "₹250Cr+", label: "Assets Under Management", icon: Building2 },
    { number: "18%*", label: "Up to Returns", icon: TrendingUp },
    { number: "5+", label: "Premium Projects", icon: Award }
  ];

  const benefits = [
    {
      title: "Financial Security",
      description: "Build a recession-proof income stream that protects your financial future",
      icon: Shield
    },
    {
      title: "Family Care",
      description: "Ensure your parents and Children's needs are met with steady passive income",
      icon: Users
    },
    {
      title: "Steady Growth",
      description: "Navigate business off-seasons with confidence and consistent returns",
      icon: TrendingUp
    },
    {
      title: "Inflation Protection",
      description: "Safeguard your wealth against inflation with appreciating real estate income",
      icon: Zap
    },
    {
      title: "Retirement Planning",
      description: "Create a worry-free retirement with guaranteed rental income",
      icon: Star
    },
    {
      title: "Life Goals",
      description: "Achieve financial milestones without compromising your lifestyle",
      icon: Award
    }
  ];

  const testimonials = [
    {
      name: "Sarvesh Kalyan",
      role: "Businessman",
      content: "The Kapil Group's stellar reputation and proven track record in Hyderabad's financial district made this investment decision effortless. Their transparency and professionalism are unmatched.",
      rating: 5,
      image: "SK"
    },
    {
      name: "Lakkineni Sravani",
      role: "IT Professional",
      content: "As a working professional, I needed an investment that didn't require active management. Kapil Business Park delivers exactly that - passive income with professional oversight.",
      rating: 5,
      image: "LS"
    },
    {
      name: "Anil Kumar",
      role: "Doctor",
      content: "The location near the international airport and the quality of tenants attracted to this project ensure stable, long-term rental income. It's a smart investment choice.",
      rating: 5,
      image: "AK"
    }
  ];

  return (
    <div className="min-h-screen bg-white font-sans">
      <Navigation />

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroImage}
            alt="Modern Commercial Building"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-transparent"></div>
        </div>

        <div className="container-professional relative z-10 pt-20">
          <div className="max-w-3xl animate-slide-in-up">
            <Badge className="bg-primary/20 text-primary border-primary/30 px-4 py-2 text-sm font-medium backdrop-blur-md mb-6 hover:bg-primary/30 transition-colors">
              Premium Commercial Real Estate
            </Badge>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight font-display">
              Build Wealth with <br />
              <span className="text-primary bg-clip-text text-transparent bg-gradient-to-r from-primary to-orange-400">
                Smart Investments
              </span>
            </h1>

            <p className="text-lg md:text-xl text-gray-200 mb-10 leading-relaxed max-w-2xl">
              Own premium commercial properties in Hyderabad's fastest-growing business district.
              Start with <span className="text-white font-semibold">₹36 lakhs</span> and earn guaranteed rental income up to <span className="text-white font-semibold">18%*</span> annually.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/projects">
                <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white font-semibold px-8 py-6 text-lg shadow-lg shadow-primary/25 transition-all hover:scale-105">
                  Explore Investments
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-2 border-white text-white hover:bg-white hover:text-black font-semibold px-8 py-6 text-lg bg-transparent backdrop-blur-sm transition-all hover:scale-105">
                  <Play className="mr-2 w-5 h-5" />
                  Start Investing
                </Button>
              </Link>
            </div>

            <div className="mt-12 flex items-center gap-2 text-sm text-green-400 bg-green-900/30 w-fit px-4 py-2 rounded-full border border-green-500/30 backdrop-blur-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>RERA Approved & Legally Compliant</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-background relative z-20 -mt-10">
        <div className="container-professional">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 text-center hover:-translate-y-2 transition-transform duration-300">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4 text-primary">
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{stat.number}</div>
                <div className="text-sm text-gray-500 font-medium uppercase tracking-wide">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="py-24 bg-gray-50">
        <div className="container-professional">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div className="max-w-2xl">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Featured <span className="text-primary">Opportunities</span>
              </h2>
              <p className="text-lg text-gray-600">
                Discover our premium commercial properties offering exceptional investment potential in prime locations.
              </p>
            </div>
            <Link to="/projects">
              <Button variant="ghost" className="text-primary hover:text-primary/80 hover:bg-primary/5 font-semibold group">
                View All Projects
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {loading ? (
              <div className="col-span-3 text-center py-20">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-500">Loading premium opportunities...</p>
              </div>
            ) : (
              featuredProjects.map((project, index) => (
                <div key={project.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 150}ms` }}>
                  <ProjectCard {...project} />
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Benefits Section with Split Layout */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="container-professional">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="absolute -top-10 -left-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-8 border-white">
                <img
                  src={benefitsImage}
                  alt="Investment Benefits"
                  className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                  <div className="text-white">
                    <div className="text-3xl font-bold mb-2">Kapil Business Park</div>
                    <p className="text-white/80">A landmark destination for global businesses</p>
                  </div>
                </div>
              </div>
              {/* Floating Card */}
              <div className="absolute -bottom-8 -right-8 bg-white p-6 rounded-xl shadow-xl border border-gray-100 max-w-xs hidden md:block">
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Growth Rate</div>
                    <div className="font-bold text-gray-900">+12.5% YoY</div>
                  </div>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full w-[75%]"></div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Why Invest with <span className="text-primary">Kapil Properties?</span>
              </h2>
              <p className="text-lg text-gray-600 mb-10 leading-relaxed">
                Transform your financial future with strategic real estate investment. We offer a pathway to financial freedom through secure, high-yield commercial assets.
              </p>

              <div className="grid sm:grid-cols-2 gap-6">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex gap-4 group">
                    <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-primary group-hover:text-white transition-colors duration-300 text-gray-600">
                      <benefit.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 mb-1 group-hover:text-primary transition-colors">{benefit.title}</h3>
                      <p className="text-sm text-gray-500 leading-relaxed">{benefit.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-gray-50">
        <div className="container-professional">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Trusted by <span className="text-primary">Investors</span>
            </h2>
            <p className="text-lg text-gray-600">
              Join hundreds of satisfied investors who have secured their financial future with us.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-none shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardContent className="p-8">
                  <div className="flex gap-1 mb-6">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                    ))}
                  </div>
                  <p className="text-gray-600 mb-8 leading-relaxed italic">"{testimonial.content}"</p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-lg">
                      {testimonial.image}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900">{testimonial.name}</div>
                      <div className="text-sm text-gray-500">{testimonial.role}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <FAQ />

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-gray-50 to-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>

        <div className="container-professional relative z-10 text-center">
          <div className="mb-6">
            <span className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 text-sm font-semibold text-primary">
              <Star className="w-4 h-4 fill-primary" />
              Start Your Journey Today
            </span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6">
            Ready to Start Your <span className="text-primary">Investment Journey?</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
            Join hundreds of smart investors who are building wealth through premium real estate. Get started in minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link to="/register">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-bold px-10 py-6 text-lg shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all">
                Create Free Account
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link to="/contact">
              <Button size="lg" variant="outline" className="border-2 border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-primary font-bold px-10 py-6 text-lg bg-white transition-all">
                Contact Sales Team
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Homepage;