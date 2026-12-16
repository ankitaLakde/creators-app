import type { ButtonHTMLAttributes } from "react";
import s from "./button.module.css";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "dark" | "light" | "red" | "outline-red"; size?: "sm" | "md" };

export default function Button({ tone = "light", size = "md", className = "", type = "button", ...rest }: Props) {
  return <button type={type} {...rest} className={`${s.button} ${s[tone]} ${s[size]} ${className}`} />;
}
