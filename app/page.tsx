'use client';

import { useState } from 'react';
import Image from 'next/image';

export default function Home() {
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'classique' | 'coupes' | 'afro' | 'soins'>('classique');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [activeLightboxImg, setActiveLightboxImg] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: 'poses',
    date: '',
  });

  const [contactData, setContactData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [contactStatus, setContactStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const response = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', phone: '', service: 'poses', date: '' });
        setTimeout(() => { setIsBookingOpen(false); setStatus('idle'); }, 5000);
      } else { setStatus('error'); }
    } catch (error) { setStatus('error'); }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactStatus('loading');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactData),
      });
      if (response.ok) {
        setContactStatus('success');
        setContactData({ name: '', email: '', subject: '', message: '' });
        setTimeout(() => { setIsContactOpen(false); setContactStatus('idle'); }, 4000);
      } else { setContactStatus('error'); }
    } catch (error) { setContactStatus('error'); }
  };

  const menuTarifs = {
    classique: [
      { name: 'Brushing', price: 'à partir de 25€' },
      { name: 'Défrisage', price: 'à partir de 90€' },
      { name: 'Coloration / Décoloration', price: 'à partir de 65€' },
      { name: 'Chignon', price: '50€' },
    ],
    coupes: [
      { name: 'Coupe enfant', price: '15€' },
      { name: 'Coupe de pointes', price: '15€' },
      { name: 'Coupe simple (Homme / Femme)', price: '20€' },
      { name: 'Coupe transformation', price: '40€' },
    ],
    afro: [
      { name: 'Retrait de tissage', price: '15€' },
      { name: 'Retrait de tresses', price: '20€' },
      { name: 'Nattes pour perruque', price: '40€' },
      { name: 'Extension – Tissage (Weaving)', price: 'à partir de 50€' },
      { name: 'Curly', price: 'à partir de 90€' },
      { name: 'Boxer Braids', price: 'à partir de 35€' },
      { name: 'Knotless Braids', price: 'à partir de 50€' },
      { name: 'Vanille (Twist)', price: 'à partir de 50€' },
      { name: 'Nattes collées (Cornrows)', price: 'à partir de 50€' },
      { name: 'Crochets Braids', price: 'à partir de 75€' },
      { name: 'Piqué-Lâché', price: 'à partir de 90€' },
      { name: 'Boho Braids', price: 'à partir de 100€' },
    ],
    soins: [
      { name: 'Shampoing', price: '15€' },
      { name: 'Shampoing-Brushing', price: 'à partir de 40€' },
      { name: 'SilkPress', price: 'à partir de 50€' },
      { name: 'Soin capillaire (à la Kératine)', price: 'à partir de 60€' },
      { name: 'Botox Capillaire', price: 'à partir de 100€' },
      { name: 'Lissage Brésilien', price: 'à partir de 130€' },
      { name: 'Lissage au Tanin', price: 'à partir de 150€' },
      { name: 'Texture Release', price: 'à partir de 150€' },
    ],
  };

  const faqs = [
    { q: "Comment dois-je préparer mes cheveux avant mon rendez-vous ?", a: "Pour garantir un résultat optimal, merci de laver et démêler soigneusement vos cheveux. Sauf mention contraire, vos cheveux doivent être propres et secs pour le début de la prestation." },
    { q: "Les mèches sont-elles fournies pour les tresses ?", a: "Les mèches ne sont pas incluses de base dans le tarif affiché. Vous pouvez les acheter de votre côté ou me spécifier la couleur souhaitée via l'espace Contact pour que je les intègre (supplément à prévoir)." },
    { q: "Où se déroulent les prestations ?", a: "Les prestations ont lieu directement à mon studio privé. L'adresse exacte et d'accès vous seront envoyées par e-mail dès la validation manuelle de votre créneau de réservation." },
    { q: "Puis-je annuler ou modifier mon rendez-vous ?", a: "Oui, vous pouvez modifier ou annuler votre rendez-vous jusqu'à 48 heures à l'avance directement par e-mail ou via le formulaire de contact." }
  ];

  const reviews = [
    { name: "Sarah M.", text: "Neema est d'une douceur incroyable et ses tracés pour mes Knotless Braids sont d'une netteté parfaite. Je recommande les yeux fermés !", role: "Cliente régulière" },
    { name: "Inès K.", text: "Le SilkPress sur mes cheveux crépus est juste magnifique, souple et brillant. En plus, le studio est super accueillant et intimiste.", role: "Prestation SilkPress" },
    { name: "Mélissa T.", text: "Première pose de Lace Wig avec Neema et le résultat est ultra naturel. Très professionnelle et ponctuelle.", role: "Prestation Poses" }
  ];

  return (
    <div className="bg-[#0D0D0D] text-white min-h-screen font-sans selection:bg-[#c5a880] selection:text-black">
      
      <style jsx global>{`
        @keyframes shine { 0% { left: -100%; } 100% { left: 100%; } }
        .animate-shine-effect { position: absolute; top: 0; width: 50%; height: 100%; background: linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0) 100%); transform: skewX(-25deg); }
        .group:hover .animate-shine-effect { animation: shine 0.85s ease-out; }
      `}</style>

      {/* --- HEADER --- */}
      <header className="border-b border-zinc-900 bg-black/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <a href="#accueil" className="block relative group">
            <div className="relative w-16 h-16 md:w-20 md:h-20 rounded-full border-2 border-zinc-800 group-hover:border-[#c5a880] transition-all duration-300 bg-black shadow-[0_0_15px_rgba(197,168,128,0.25)] group-hover:shadow-[0_0_30px_rgba(197,168,128,0.6)] overflow-hidden flex items-center justify-center">
              <Image src="/images/logo.png" alt="Logo JKM NEEMA" fill className="object-cover rounded-full" priority />
              <div className="animate-shine-effect" />
            </div>
          </a>
          <nav className="hidden md:flex space-x-8 text-sm tracking-widest font-medium uppercase text-zinc-400">
            <a href="#accueil" className="hover:text-[#c5a880] transition">Accueil</a>
            <a href="#lookbook" className="hover:text-[#c5a880] transition">Lookbook</a>
            <a href="#prestations" className="hover:text-[#c5a880] transition">Prestations</a>
            <a href="#tarifs" className="hover:text-[#c5a880] transition">Tarifs</a>
            <a href="#faq" className="hover:text-[#c5a880] transition">FAQ</a>
            <button onClick={() => setIsContactOpen(true)} className="hover:text-[#c5a880] transition uppercase tracking-widest text-sm font-medium">Contact</button>
          </nav>
          <button onClick={() => setIsBookingOpen(true)} className="bg-[#c5a880] text-black px-6 py-3 text-xs font-bold tracking-wider uppercase rounded-sm hover:bg-[#b0936b] transition">
            Prendre rendez-vous
          </button>
        </div>
      </header>

      {/* --- HERO SECTION --- */}
      <section id="accueil" className="relative min-h-[85vh] md:min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image src="/images/hero.jpg" alt="Arrière-plan JKM Neema" fill className="object-cover object-center opacity-45" priority />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D] via-transparent to-transparent z-10" />
        </div>
        <div className="relative z-20 max-w-7xl mx-auto px-6 py-24 md:py-32 w-full">
          <div className="max-w-2xl space-y-8">
            <div className="space-y-3">
              <span className="block text-lg md:text-xl font-serif tracking-[0.4em] uppercase font-bold bg-gradient-to-r from-[#e3cfa8] via-[#c5a880] to-[#aa8c60] bg-clip-text text-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                JKM NEEMA
              </span>
              <p className="text-xs text-zinc-400 tracking-wider">2 Corinthiens 12:9</p>
            </div>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif leading-tight font-normal text-white">
              La beauté <br /><span className="italic text-[#c5a880]">vient à vous</span>
            </h1>
            <p className="text-zinc-300 text-base md:text-lg leading-relaxed">
              Bienvenue chez JKM NEEMA. Chaque coiffure raconte une histoire et j'ai à cœur que chacune de mes clientes reparte en se sentant belle, confiante et mise en valeur. J'ai hâte de te recevoir.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <button onClick={() => setIsBookingOpen(true)} className="bg-[#c5a880] text-black px-10 py-5 text-xs font-bold tracking-widest uppercase rounded-sm hover:bg-[#b0936b] transition shadow-lg">
                Prendre rendez-vous
              </button>
              <a href="#lookbook" className="border border-zinc-500 hover:border-white text-white px-10 py-5 text-xs font-bold tracking-widest uppercase rounded-sm transition flex items-center bg-black/40 backdrop-blur-sm">
                Voir le Lookbook
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* --- LOOKBOOK INTERACTIF --- */}
      <section id="lookbook" className="py-24 px-6 max-w-7xl mx-auto border-t border-zinc-950">
        <div className="text-center space-y-4 mb-16">
          <span className="text-sm uppercase tracking-[0.3em] text-[#c5a880] font-bold">Inspiration</span>
          <h2 className="text-4xl md:text-5xl font-serif text-white">Le Lookbook JKM Neema</h2>
          <p className="text-zinc-500 text-xs tracking-wider uppercase">Cliquez sur une photo pour l'agrandir</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          <div onClick={() => setActiveLightboxImg('/images/photo1.jpg')} className="relative aspect-[4/3] md:aspect-[3/4] w-full overflow-hidden rounded-sm border border-zinc-900 group cursor-zoom-in">
            <Image src="/images/photo1.jpg" alt="Création JKM Neema 1" fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
          </div>
          <div onClick={() => setActiveLightboxImg('/images/photo2.jpg')} className="relative aspect-[4/3] md:aspect-[3/4] w-full overflow-hidden rounded-sm border border-zinc-900 group md:translate-y-8 cursor-zoom-in">
            <Image src="/images/photo2.jpg" alt="Création JKM Neema 2" fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
          </div>
          <div onClick={() => setActiveLightboxImg('/images/photo3.jpg')} className="relative aspect-[4/3] md:aspect-[3/4] w-full overflow-hidden rounded-sm border border-zinc-900 group cursor-zoom-in">
            <Image src="/images/photo3.jpg" alt="Création JKM Neema 3" fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
          </div>
        </div>
      </section>

      {/* --- POP-UP LIGHTBOX --- */}
      {activeLightboxImg && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 z-50 cursor-zoom-out" onClick={() => setActiveLightboxImg(null)}>
          <button className="absolute top-6 right-6 text-white text-3xl hover:text-[#c5a880] transition">✕</button>
          <div className="relative max-w-4xl max-h-[85vh] w-full h-full" onClick={(e) => e.stopPropagation()}>
            <Image src={activeLightboxImg} alt="Zoom Création JKM Neema" fill className="object-contain" />
          </div>
        </div>
      )}

      {/* --- PRESTATIONS --- */}
      <section id="prestations" className="border-t border-zinc-900 bg-transparent py-28 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-4 mb-20">
            <span className="text-sm uppercase tracking-[0.3em] text-[#c5a880] font-bold">Prestations</span>
            <h2 className="text-4xl md:text-5xl font-serif text-white">Des services pour révéler votre beauté</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {['Poses', 'Braids', 'Coiffures', 'Vente & Soins'].map((title, i) => (
              <div key={i} className="bg-transparent border border-zinc-800 hover:border-[#c5a880]/50 rounded-sm p-8 space-y-8 flex flex-col justify-between transition-all duration-300 backdrop-blur-sm group">
                <div className="space-y-4">
                  <h3 className="font-serif font-bold text-xl uppercase tracking-wider text-[#c5a880] group-hover:text-white transition">{title}</h3>
                  <p className="text-zinc-300 text-sm leading-relaxed">Prestations haut de gamme exécutées avec précision pour un rendu naturel et durable.</p>
                </div>
                <a href="#tarifs" className="text-xs font-bold tracking-widest text-white hover:text-[#c5a880] transition self-start flex items-center gap-2">
                  CONSULTER LES TARIFS →
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- TARIFS --- */}
      <section id="tarifs" className="border-t border-zinc-900 bg-black/40 py-28 px-6 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <span className="text-sm uppercase tracking-[0.3em] text-[#c5a880] font-bold">Le Menu</span>
            <h2 className="text-4xl md:text-5xl font-serif text-white">Nos Tarifs & Prestations</h2>
          </div>
          <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-12 border-b border-zinc-900 pb-4">
            {(Object.keys(menuTarifs) as Array<keyof typeof menuTarifs>).map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`px-5 py-3 text-xs tracking-widest font-bold uppercase transition rounded-sm ${activeTab === tab ? 'bg-[#c5a880] text-black' : 'bg-transparent text-zinc-400 hover:text-white'}`}>
                {tab === 'classique' ? 'Coiffures Classiques' : tab === 'coupes' ? 'Coupes' : tab === 'afro' ? 'Coiffures Afro' : 'Soins'}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            {menuTarifs[activeTab].map((item, index) => (
              <div key={index} className="flex justify-between items-end group py-2 border-b border-zinc-900/60 hover:border-zinc-800 transition">
                <span className="text-zinc-200 group-hover:text-[#c5a880] font-medium transition text-base tracking-wide">{item.name}</span>
                <div className="flex-1 mx-3 border-b border-dashed border-zinc-800 group-hover:border-zinc-700 mb-1" />
                <span className="text-[#c5a880] font-mono font-bold text-sm tracking-widest whitespace-nowrap">{item.price}</span>
              </div>
            ))}
          </div>
          <div className="text-center pt-12">
            <button onClick={() => setIsBookingOpen(true)} className="bg-transparent border border-[#c5a880] text-[#c5a880] hover:bg-[#c5a880] hover:text-black px-8 py-4 text-xs font-bold tracking-widest uppercase rounded-sm transition">
              Réserver une formule
            </button>
          </div>
        </div>
      </section>

      {/* --- TEMOIGNAGES CLIENTS --- */}
      <section className="border-t border-zinc-950 py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <span className="text-sm uppercase tracking-[0.3em] text-[#c5a880] font-bold">Avis</span>
          <h2 className="text-4xl md:text-5xl font-serif text-white">Mots Doux de mes Clientes</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((rev, i) => (
            <div key={i} className="border border-zinc-900 p-8 rounded-sm bg-black/20 backdrop-blur-sm space-y-4 flex flex-col justify-between">
              <p className="text-zinc-300 italic text-sm leading-relaxed">"{rev.text}"</p>
              <div>
                <span className="block text-white text-sm font-semibold tracking-wide">{rev.name}</span>
                <span className="block text-xs text-[#c5a880] mt-0.5">{rev.role}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* --- SECTION À PROPOS --- */}
      <section id="propos" className="max-w-7xl mx-auto px-6 py-28 grid md:grid-cols-2 gap-16 items-center border-t border-zinc-950">
        <div className="space-y-8">
          <div className="space-y-3">
            <span className="text-sm uppercase tracking-[0.3em] text-[#c5a880] font-bold">Notre histoire</span>
            <h2 className="text-4xl md:text-5xl font-serif text-white">Pourquoi choisir Neema ?</h2>
          </div>
          <p className="text-zinc-300 text-base md:text-lg leading-relaxed">
            La coiffure m'accompagne depuis toujours. Aujourd'hui, JKM NEEMA marque un nouveau départ : une nouvelle identité, une nouvelle vision, mais la même passion. <strong>Neema</strong> qui signifie « grâce » représente tout ce que je souhaite transmettre à travers mon travail : douceur, patience et attention.
          </p>
        </div>
        <div className="relative border border-zinc-800 rounded-sm overflow-hidden p-12 flex flex-col justify-end min-h-[500px] shadow-2xl">
          <Image src="/images/photo3.jpg" alt="Esprit JKM Neema" fill className="object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent"></div>
          <div className="relative z-10 bg-black/60 border border-zinc-800 p-8 rounded-sm backdrop-blur-md max-w-md">
            <p className="text-lg text-[#c5a880] font-serif italic leading-relaxed">"Mon métier : sublimer chaque femme et révéler sa confiance."</p>
            <span className="block mt-4 text-xs font-bold uppercase tracking-[0.2em] text-white">— Neema</span>
          </div>
        </div>
      </section>

      {/* --- FAQ ACCORDEON --- */}
      <section id="faq" className="border-t border-zinc-900 bg-black/20 py-28 px-6 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <span className="text-sm uppercase tracking-[0.3em] text-[#c5a880] font-bold">Questions</span>
            <h2 className="text-4xl md:text-5xl font-serif text-white">Foire Aux Questions</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="border-b border-zinc-900 pb-4">
                <button onClick={() => toggleFaq(index)} className="w-full flex justify-between items-center py-4 text-left font-medium text-base text-zinc-100 hover:text-[#c5a880] transition group">
                  <span className="tracking-wide">{faq.q}</span>
                  <span className="text-xl ml-4 text-zinc-500 group-hover:text-[#c5a880] transition">{openFaqIndex === index ? '−' : '+'}</span>
                </button>
                <div className={`overflow-hidden transition-all duration-300 max-h-0 ${openFaqIndex === index ? 'max-h-40 mt-2' : ''}`}>
                  <p className="text-sm text-zinc-400 leading-relaxed pr-6">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- FORMULAIRE DE RÉSERVATION --- */}
      {isBookingOpen && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-lg flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-[#111] border border-zinc-800 rounded-sm w-full max-w-lg p-6 md:p-10 relative shadow-2xl">
            <button onClick={() => setIsBookingOpen(false)} className="absolute top-5 right-5 text-zinc-400 hover:text-white text-2xl">✕</button>
            <div className="text-center mb-8">
              <h3 className="font-serif text-3xl text-white">Prendre rendez-vous</h3>
              <p className="text-zinc-400 text-sm mt-3">Un mail de suivi contenant le statut de votre créneau vous sera envoyé automatiquement.</p>
            </div>
            {status === 'success' ? (
              <div className="text-center py-10 space-y-4">
                <div className="text-5xl">✨</div>
                <h4 className="text-xl text-[#c5a880] font-bold">Demande de réservation reçue !</h4>
                <p className="text-zinc-400 text-sm">
                  Neema vérifie ses disponibilités. Vous recevrez un e-mail de confirmation avec l'adresse exacte dès que votre créneau sera validé.
                </p>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-5 text-sm text-zinc-200">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1">Nom complet</label>
                  <input type="text" required className="w-full bg-[#1A1A1A] border border-zinc-800 p-4 focus:border-[#c5a880] outline-none text-white transition" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1">Email</label>
                    <input type="email" required className="w-full bg-[#1A1A1A] border border-zinc-800 p-4 focus:border-[#c5a880] outline-none text-white transition" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1">Téléphone</label>
                    <input type="tel" required className="w-full bg-[#1A1A1A] border border-zinc-800 p-4 focus:border-[#c5a880] outline-none text-white transition" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1">Prestation</label>
                  <select className="w-full bg-[#1A1A1A] border border-zinc-800 p-4 focus:border-[#c5a880] outline-none text-white transition" value={formData.service} onChange={(e) => setFormData({...formData, service: e.target.value})}>
                    <option value="poses">Poses</option>
                    <option value="braids">Coiffures Afro / Braids</option>
                    <option value="classique">Coiffures Classiques</option>
                    <option value="soins">Soins Profonds / Lissage</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1">Date & Heure souhaitées</label>
                  <input type="datetime-local" required className="w-full bg-[#1A1A1A] border border-zinc-800 p-4 focus:border-[#c5a880] outline-none text-white transition" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
                </div>
                <button type="submit" disabled={status === 'loading'} className="w-full bg-[#c5a880] text-black font-bold py-4 text-xs uppercase tracking-widest rounded-sm hover:bg-[#b0936b] transition">
                  {status === 'loading' ? 'Enregistrement...' : 'CONFIRMER MON RENDEZ-VOUS'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* --- FORMULAIRE DE CONTACT --- */}
      {isContactOpen && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-lg flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-[#111] border border-zinc-800 rounded-sm w-full max-w-lg p-6 md:p-10 relative shadow-2xl">
            <button onClick={() => setIsContactOpen(false)} className="absolute top-5 right-5 text-zinc-400 hover:text-white text-2xl">✕</button>
            <div className="text-center mb-8">
              <h3 className="font-serif text-3xl text-white">Écrire un message</h3>
              <p className="text-zinc-400 text-sm mt-3">Une question, une demande de partenariat ou un besoin spécifique ? Laissez-moi votre message.</p>
            </div>
            {contactStatus === 'success' ? (
              <div className="text-center py-10 space-y-4">
                <div className="text-5xl">✉️</div>
                <h4 className="text-xl text-[#c5a880] font-bold">Message envoyé !</h4>
                <p className="text-zinc-400 text-sm">Merci pour votre message, Neema vous répondra dans les plus brefs délais.</p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-5 text-sm text-zinc-200">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1">Votre Nom</label>
                  <input type="text" required className="w-full bg-[#1A1A1A] border border-zinc-800 p-4 focus:border-[#c5a880] outline-none text-white transition" value={contactData.name} onChange={(e) => setContactData({...contactData, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1">Votre Email</label>
                  <input type="email" required className="w-full bg-[#1A1A1A] border border-zinc-800 p-4 focus:border-[#c5a880] outline-none text-white transition" value={contactData.email} onChange={(e) => setContactData({...contactData, email: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1">Objet du message</label>
                  <input type="text" required placeholder="Ex: Question sur une prestation, Raw hair..." className="w-full bg-[#1A1A1A] border border-zinc-800 p-4 focus:border-[#c5a880] outline-none text-white text-xs transition" value={contactData.subject} onChange={(e) => setContactData({...contactData, subject: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-1">Votre Message</label>
                  <textarea rows={4} required placeholder="Écrivez votre texte ici..." className="w-full bg-[#1A1A1A] border border-zinc-800 p-4 focus:border-[#c5a880] outline-none text-white text-xs transition" value={contactData.message} onChange={(e) => setContactData({...contactData, message: e.target.value})} />
                </div>
                <button type="submit" disabled={contactStatus === 'loading'} className="w-full bg-[#c5a880] text-black font-bold py-4 text-xs uppercase tracking-widest rounded-sm hover:bg-[#b0936b] transition">
                  {contactStatus === 'loading' ? 'Envoi en cours...' : 'ENVOYER MON MESSAGE'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* --- FOOTER --- */}
      <footer id="contact" className="border-t border-zinc-900 bg-black text-zinc-400 py-20 px-6 text-sm">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="space-y-6">
            <div className="relative w-16 h-16 rounded-full border border-zinc-800 bg-black overflow-hidden flex items-center justify-center">
              <Image src="/images/logo.png" alt="Logo JKM NEEMA" fill className="object-cover rounded-full" />
            </div>
            <p className="text-zinc-500 max-w-xs leading-relaxed">Prestations de tresses d'excellence et poses haut de gamme.</p>
          </div>
          <div className="space-y-4">
            <h4 className="text-white text-xs uppercase tracking-widest font-bold">Rapides</h4>
            <ul className="space-y-2 text-zinc-500">
              <li><a href="#accueil" className="hover:text-white transition">Accueil</a></li>
              <li><a href="#lookbook" className="hover:text-white transition">Lookbook</a></li>
              <li><a href="#tarifs" className="hover:text-white transition">Tarifs</a></li>
              <li><a href="#propos" className="hover:text-white transition">À propos</a></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-white text-xs uppercase tracking-widest font-bold">Infos</h4>
            <ul className="space-y-2 text-zinc-500">
              <li>Studio Privé</li>
              <li>Sur rendez-vous</li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-white text-xs uppercase tracking-widest font-bold">Localisation</h4>
            <p className="text-zinc-500 leading-relaxed">Adresse exacte transmise par e-mail après validation de votre réservation.</p>
            <button onClick={() => setIsContactOpen(true)} className="border border-zinc-800 hover:border-white text-white px-5 py-3 text-xs tracking-wider uppercase font-semibold transition">Me Contacter</button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-zinc-900 text-center text-zinc-600 text-xs">
          © 2026 Neema — Tous droits réservés.
        </div>
      </footer>

    </div>
  );
}