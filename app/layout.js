import './globals.css';

export const metadata = {
  title: 'GCE Fleet Demo',
  description: 'Vehicle tracking & movement orders demo',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
