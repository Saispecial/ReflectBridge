import "@fontsource-variable/dm-sans";
import "./style.css";
export const metadata = {
  title: "ReflectBridge | Coaching studio",
  description: "Daily reasoning practice with a human coach.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
