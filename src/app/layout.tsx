import type { Metadata } from "next";
import Link from "next/link";
import { CartProvider } from "../infrastructure/ui/context/CartContext";
import { ToastProvider } from "../infrastructure/ui/context/ToastContext";
import { CartIcon } from "../infrastructure/ui/components/cart/CartIcon";
import { Footer } from "../infrastructure/ui/components/layout/Footer";
import "./globals.css";
import styles from "../infrastructure/ui/components/layout/Header/Header.module.css";

export const metadata: Metadata = {
  title: "E-commerce Modular",
  description: "E-commerce application with Hexagonal Architecture",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <CartProvider>
            <header className={styles.mainHeader}>
              <div className={styles.headerContent}>
                <Link href="/" className={styles.logo}>
                  HexShop
                </Link>
                <nav className={styles.mainNav}>
                  <Link href="/all/c">Catalog</Link>
                  <Link href="/profile">Profile</Link>
                  <CartIcon />
                </nav>
              </div>
            </header>
            {children}
            <Footer />
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
