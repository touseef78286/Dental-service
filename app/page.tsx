import { Metadata } from 'next';
import HomePage from '@sections/home';

export const metadata: Metadata = {
  title: 'Anas Dental Services | Premium Dental Clinic in Lahore',
  description:
    'Premium dental services in Lahore combining modern dentistry, thoughtful care, and personalized patient comfort.',
  alternates: { canonical: '/' },
};

export default function Home() {
  return <HomePage />;
}
