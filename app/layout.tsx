import './globals.css';

export const metadata = {
  title: 'Tuning Tech Pro Shop',
  description: 'Tienda online de alto rendimiento y accesorios de tuning',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-black text-white antialiased">
        {children}
      </body>
    </html>
  );
}