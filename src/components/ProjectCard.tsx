import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, ArrowRight, Star, Ruler, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

interface ProjectCardProps {
  id: string;
  title: string;
  location: string;
  price: string;
  image: string | null;
  area: string;
  status: "Available" | "Sold Out" | "Coming Soon";
  description: string;
}

const getStatusConfig = (status: ProjectCardProps["status"]) => {
  switch (status) {
    case "Available":
      return {
        bg: "bg-emerald-500/90 text-white border-emerald-400/50",
        label: "Available",
      };
    case "Sold Out":
      return {
        bg: "bg-rose-500/90 text-white border-rose-400/50",
        label: "Sold Out",
      };
    case "Coming Soon":
      return {
        bg: "bg-orange-500/90 text-white border-orange-400/50",
        label: "Coming Soon",
      };
    default:
      return {
        bg: "bg-gray-500/90 text-white border-gray-400/50",
        label: status,
      };
  }
};

export default function ProjectCard({
  id,
  title,
  location,
  price,
  image,
  area,
  status,
  description,
}: ProjectCardProps) {
  const placeholder =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect fill='%231a1a1a' width='400' height='300'/%3E%3Ctext x='50%25' y='50%25' font-size='18' fill='%234b5563' text-anchor='middle' dy='.3em'%3ENo Image%3C/text%3E%3C/svg%3E";

  const displayImage = image || placeholder;
  const statusConfig = getStatusConfig(status);

  return (
    <div className="group relative w-full h-[420px] overflow-hidden rounded-3xl bg-gray-900 shadow-xl transition-all duration-500 hover:shadow-2xl hover:-translate-y-2">
      {/* Full Height Background Image */}
      <div className="absolute inset-0">
        <img
          src={displayImage}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          onError={(e) => {
            e.currentTarget.src = placeholder;
          }}
        />
        {/* Gradient Overlay - Always visible but darker at bottom */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 transition-opacity duration-500" />
      </div>

      {/* Top Content */}
      <div className="absolute top-0 left-0 right-0 p-5 flex justify-between items-start z-10">
        <Badge
          className={`${statusConfig.bg} border backdrop-blur-md px-3 py-1.5 text-xs font-bold tracking-wide shadow-lg`}
        >
          {statusConfig.label}
        </Badge>

        <div className="flex flex-col items-end gap-2">
          <div className="rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 shadow-lg">
            <span className="text-lg font-bold text-white tracking-tight">{price}</span>
          </div>
          {area && area !== "N/A" && (
            <div className="flex items-center gap-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 px-3 py-1 text-[10px] font-medium text-white/90">
              <Ruler className="size-3" />
              {area}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Content - Glassmorphism Panel */}
      <div className="absolute bottom-0 left-0 right-0 p-5 z-10 translate-y-2 transition-transform duration-500 group-hover:translate-y-0">
        {/* Premium Tag */}
        <div className="mb-2 inline-flex items-center gap-1 rounded-full bg-primary/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
          <Star className="size-3 fill-white" />
          Premium
        </div>

        {/* Title */}
        <h3 className="mb-1 text-2xl font-bold text-white leading-tight">
          {title}
        </h3>

        {/* Location */}
        <div className="mb-4 flex items-center text-sm text-gray-300">
          <MapPin className="mr-1.5 size-4 flex-shrink-0 text-primary" />
          <span className="line-clamp-1">{location}</span>
        </div>

        {/* Description - Reveals on Hover */}
        <div className="grid grid-rows-[0fr] transition-all duration-500 group-hover:grid-rows-[1fr]">
          <div className="overflow-hidden">
            <p className="mb-5 text-sm text-gray-300/90 leading-relaxed line-clamp-2">
              {description || "Experience luxury living with state-of-the-art amenities and premium finishes in a prime location."}
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <Link to={`/projects/${id}`} className="block">
          <Button
            className="w-full rounded-xl bg-white text-black font-bold hover:bg-primary hover:text-white transition-all duration-300 h-12 shadow-lg group/btn"
          >
            <span className="flex items-center justify-center gap-2">
              View Property
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover/btn:rotate-45" />
            </span>
          </Button>
        </Link>
      </div>
    </div>
  );
}