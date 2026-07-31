import Link from 'next/link';
import { Container } from '@components/ui/container';
import { Text } from '@components/ui/text';

const CURRENT_YEAR = new Date().getFullYear();

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Doctors', href: '/doctors' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white py-14">
      <Container size="xl">
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold text-slate-950">Anas Dental Services</h2>
            <Text className="mt-4 text-sm leading-7 text-slate-600">
              Premium dental care in Lahore. Contact the clinic by phone, email, or visit the
              location for a calm, private appointment experience.
            </Text>
          </div>
          <div>
            <Text className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">
              Quick links
            </Text>
            <div className="mt-4 space-y-3 text-sm text-slate-700">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className="block hover:text-brand-700">
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <Text className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">
              Contact
            </Text>
            <div className="mt-4 space-y-2 text-sm text-slate-700">
              <a href="tel:03036400032" className="block hover:text-brand-700">
                0303-6400032
              </a>
              <a href="mailto:anasdentalservices7@gmail.com" className="block hover:text-brand-700">
                anasdentalservices7@gmail.com
              </a>
              <p>Near KM Boys & Girls Hostel, Retti Gun Road, Lahore</p>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-200 pt-6 text-sm text-slate-500">
          © {CURRENT_YEAR} Anas Dental Services. All placeholder content is clearly marked for
          future refinement.
        </div>
      </Container>
    </footer>
  );
}
