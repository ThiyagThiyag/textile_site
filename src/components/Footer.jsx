import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-[#3A4F41]/15 bg-[#3A4F41] text-[#F9F6F0]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 text-[#C5A880]">
              <Sparkles className="h-4 w-4" />
              <span className="text-[11px] font-medium uppercase tracking-[0.26em]">
                Maison Valençon Atelier
              </span>
            </div>
            <h3 className="mt-3 font-serif text-2xl font-medium tracking-wide text-[#FBF9F5]">
              Heirloom textiles cut to order from Europe &amp; India’s finest heritage mills.
            </h3>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#F9F6F0]/75">
              Every meter is inspected by hand on brass-tipped cutting tables, wrapped in acid-free
              tissue, and dispatched globally within 48 hours.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#C5A880]/40 bg-[#28382D]/60 px-4 py-2 text-xs text-[#C5A880]">
              Atelier Privileges: Use code <strong className="font-semibold text-[#FBF9F5]">ATELIER15</strong> for 15% off
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C5A880]">
              Fabric Houses
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F9F6F0]/80">
              <li>
                <Link to="/shop?category=Pure+Silk" className="hover:text-[#C5A880] transition-colors">
                  Pure Mulberry Silk
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Organic+Linen" className="hover:text-[#C5A880] transition-colors">
                  Belgian Organic Linen
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Handwoven+Cotton" className="hover:text-[#C5A880] transition-colors">
                  Handwoven Heritage Cotton
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Velvet" className="hover:text-[#C5A880] transition-colors">
                  Italian Silk Velvet
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C5A880]">
              Concierge &amp; Care
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F9F6F0]/80">
              <li>Complimentary Shipping Over $250</li>
              <li>Trade &amp; Couture Bolt Pricing</li>
              <li>OEKO-TEX® &amp; GOTS Certified Mills</li>
              <li>concierge@maisonvalencon.com</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#F9F6F0]/15 pt-8 text-xs text-[#F9F6F0]/60 sm:flex-row">
          <p>© {new Date().getFullYear()} Maison Valençon Textiles. Crafted with artisanal care.</p>
          <p className="tracking-[0.18em] uppercase text-[#C5A880]">
            Como · Lyon · Kortrijk · Jaipur
          </p>
        </div>
      </div>
    </footer>
  );
}
