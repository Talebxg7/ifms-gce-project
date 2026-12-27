import { ClerkProvider } from '@clerk/nextjs';
import 'leaflet/dist/leaflet.css';
import './globals.css';

export const metadata = {
  title: 'GCE Fleet Demo',
  description: 'Vehicle tracking & movement orders demo',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
      <ClerkProvider afterSignOutUrl="/sign-in">{children}</ClerkProvider></body>
    </html>
  );
}
