import Star from "@/components/sky/Star";

/** The Astrael mark: the four-point star from design/astrael-logo. */
const LogoMark = ({ size = 20, className = "" }: { size?: number; className?: string }) => <Star size={size} className={className} />;

export default LogoMark;
