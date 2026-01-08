import Image from "next/image";
import { Logo } from "@/assets/images";
type LogoMarkProps = {
  className?: string;
  title?: string;
  width?: number;
  height?: number;
};

export const LogoMark = ({
  className,
  title = "Capital Catalyst",
  width = 44,
  height = 44,
}: LogoMarkProps) => {
  const classes = className ? `${className}` : "h-11 w-11";

  return (
      <Image src={Logo} alt={title} width={width} height={height} className={classes} />
  );
};
