import { FC, useState } from 'react';
import { Phone, Search, CornerDownRight, Copy, Check } from 'lucide-react';
import { EmergencyContact, Language } from '../types.ts';
import { TRANSLATIONS } from '../data.ts';

interface EmergencyContactsProps {
  contacts: EmergencyContact[];
  lang: Language;
}

export const EmergencyContacts: FC<EmergencyContactsProps> = ({ contacts, lang }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const t = TRANSLATIONS[lang];

  const handleCopy = (id: string, number: string) => {
    navigator.clipboard.writeText(number);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredContacts = contacts.filter(contact => {
    const text = (lang === 'mr' ? contact.titleMr + contact.areaMr : contact.title + contact.area).toLowerCase();
    return text.includes(query.toLowerCase()) || contact.number.includes(query);
  });

  return (
    <div id="emergency-contacts" className="bg-white rounded-xl shadow-sm border border-natural-border p-5 md:p-6 transition hover:shadow-md text-natural-forest">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-natural-border gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="p-2.5 bg-[#FFE8D6] text-natural-terracotta rounded-xl">
            <Phone size={22} className="animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-natural-forest font-sans">
              {t.contactsHeader}
            </h2>
            <p className="text-xs text-natural-sage mt-0.5 font-medium">
              {t.contactsSub}
            </p>
          </div>
        </div>

        {/* Local Search inside numbers */}
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-natural-sage" />
          <input
            type="text"
            placeholder={lang === 'mr' ? 'नाव किंवा नंबर शोधा...' : 'Search contact names...'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-white text-natural-forest font-sans text-xs pl-10 pr-4 py-2.5 rounded-xl border border-natural-border focus:border-natural-terracotta focus:outline-none transition inline-block font-semibold"
          />
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
        {filteredContacts.length === 0 ? (
          <div className="col-span-full py-10 text-center text-natural-sage text-sm italic font-sans bg-natural-sand/10 border border-dashed border-natural-border rounded-xl">
            {lang === 'mr' ? 'कोणतेही संपर्क सापडले नाहीत' : 'No emergency desks found matching query'}
          </div>
        ) : (
          filteredContacts.map((c) => (
            <div
              key={c.id}
              className="border border-natural-border hover:border-natural-terracotta bg-natural-sand rounded-xl p-4.5 flex flex-col justify-between transition duration-200"
            >
              <div>
                <span className="text-[10px] text-natural-forest font-bold tracking-wider uppercase bg-natural-light-sage px-2 py-0.5 rounded border border-natural-border/60">
                  {lang === 'mr' ? c.areaMr : c.area}
                </span>

                <h3 className="text-sm font-extrabold text-natural-forest font-sans tracking-tight mt-3">
                  {lang === 'mr' ? c.titleMr : c.title}
                </h3>
              </div>

              {/* Number action footer */}
              <div className="flex items-center justify-between mt-5 border-t border-natural-border pt-3.5">
                <a
                  href={`tel:${c.number}`}
                  className="text-sm font-black text-natural-crimson font-mono flex items-center hover:underline"
                >
                  <Phone size={14} className="mr-1.5 text-natural-terracotta" />
                  {c.number}
                </a>

                <div className="flex gap-2">
                  {/* Copy Button */}
                  <button
                    onClick={() => handleCopy(c.id, c.number)}
                    className="p-1.5 hover:bg-natural-gray-bg rounded-lg text-natural-sage hover:text-natural-forest transition cursor-pointer"
                    title={lang === 'mr' ? 'नंबर कॉपी करा' : 'Copy Number'}
                  >
                    {copiedId === c.id ? <Check size={14} className="text-natural-forest" /> : <Copy size={14} />}
                  </button>

                  {/* Immediate dial href link */}
                  <a
                    href={`tel:${c.number}`}
                    className="bg-natural-terracotta hover:bg-[#C97C33] active:scale-95 text-white px-3 py-1.5 rounded-lg text-xs font-bold font-sans transition flex items-center space-x-1"
                  >
                    <span>{t.dialButton}</span>
                  </a>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};
