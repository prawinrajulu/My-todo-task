import './globals.css';
import type { Metadata } from 'next';
import { Shell } from '@/components/layout/Shell';

export const metadata: Metadata = {
  title: 'Work OS — Personal Productivity System',
  description: 'Production-Ready Personal Work OS for student academics, dev projects, and task management',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
