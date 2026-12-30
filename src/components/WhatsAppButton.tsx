import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl } from '../utils/helpers';

export const WhatsAppButton: React.FC = () => {
  const { siteContent } = useApp();
  const url = buildWhatsAppUrl(
    siteContent.whatsappNumber,
    `Hi ${siteContent.contactPerson}! I visited the 7 Days Fitness website and would like to know more about membership plans & supplements.`
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold px-4 py-3 rounded-full shadow-[0_8px_30px_rgba(37,211,102,0.45)] transition-transform hover:scale-105 active:scale-95 group"
    >
      <MessageCircle className="w-5 h-5 fill-white text-[#25D366]" />
      <span className="hidden sm:inline text-sm pr-1">WhatsApp Us</span>
    </a>
  );
};
