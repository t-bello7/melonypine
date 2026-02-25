import Image from "next/image";
import { Logo } from "@/assets/images";

type LogoMarkProps = {
  className?: string;
  title?: string;
  width?: number;
  height?: number;
  mode?: "light" | "dark";
};

export const LogoMark = ({
  className,
  title = "Cryptogram",
  width = 44,
  height = 44,
  mode = "light",
}: LogoMarkProps) => {
  const classes = className ? `${className}` : "h-11 w-11";
  // if (mode === "dark") {
  //   return (
  //     <Image
  //       src={BlackLogo}
  //       alt={title}
  //       width={width}
  //       height={height}
  //     />
  //   );
  // }
  return (
    <Image src={Logo} alt={title} width={width} height={height} className={classes} />
  );
};
