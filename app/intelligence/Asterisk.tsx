import Image from "next/image";
import asterisk from "@/public/images/branding/asterisk.png";

export default function Asterisk({ className, sizes }: { className: string; sizes: string }) {
  return <Image src={asterisk} alt="" className={className} sizes={sizes} />;
}
