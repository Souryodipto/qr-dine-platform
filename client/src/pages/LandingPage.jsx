import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { IconQR, IconZap, IconAnalytics, IconShield, IconArrowRight, IconCheck, IconGlobe, IconStore } from '../components/shared/Icons';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] } })
};

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 overflow-hidden">
      {/* ─── Navbar ─── */}
      <header role="banner">
        <nav className="fixed top-0 left-0 right-0 z-50 border-b border-stone-800/60" style={{ background: 'rgba(12,10,9,0.85)', backdropFilter: 'blur(16px)' }} aria-label="Main navigation">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5 group" aria-label="QR Dine home">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center" aria-hidden="true">
                <IconQR size={16} className="text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight" style={{ fontFamily: 'Outfit' }}>QR Dine</span>
            </Link>
            <div className="hidden md:flex items-center gap-8" role="navigation" aria-label="Page sections">
              <a href="#features" className="text-sm text-stone-400 hover:text-stone-100 transition-colors">Features</a>
              <a href="#how-it-works" className="text-sm text-stone-400 hover:text-stone-100 transition-colors">How It Works</a>
              <a href="#pricing" className="text-sm text-stone-400 hover:text-stone-100 transition-colors">Pricing</a>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/restaurant/login" className="hidden sm:inline-flex text-sm text-stone-400 hover:text-stone-100 transition-colors px-4 py-2">
                Sign In
              </Link>
              <Link to="/restaurant/register" className="btn-primary text-sm !py-2.5 !px-5 inline-flex items-center gap-2">
                Get Started <IconArrowRight size={14} />
              </Link>
            </div>
          </div>
        </nav>
      </header>

      <main role="main">
        {/* ─── Hero ─── */}
        <section className="relative pt-32 pb-20 md:pt-44 md:pb-32 px-6" aria-label="Hero">
          {/* Background glow */}
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-20" style={{ background: 'radial-gradient(circle, rgba(217,119,6,0.3) 0%, transparent 70%)' }} aria-hidden="true" />
          
          <div className="max-w-5xl mx-auto text-center relative z-10">
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-stone-800 bg-stone-900/80 text-xs text-stone-400 mb-8"
              role="status" aria-label="Platform status">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              Now serving 500+ restaurants
            </motion.div>
            
            <motion.h1 initial="hidden" animate="visible" variants={fadeUp} custom={1}
              className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.1]" style={{ fontFamily: 'Outfit' }}>
              <span className="gradient-text-hero">The ordering platform</span>
              <br />
              <span className="text-stone-50">your café deserves</span>
            </motion.h1>
            
            <motion.p initial="hidden" animate="visible" variants={fadeUp} custom={2}
              className="text-lg md:text-xl text-stone-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              QR-based menus, real-time order management, and seamless payments — all in one platform built for modern cafés and restaurants.
            </motion.p>
            
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={3}
              className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/restaurant/register" className="btn-primary text-base !py-3.5 !px-8 inline-flex items-center gap-2 w-full sm:w-auto justify-center">
                Start Free Trial <IconArrowRight size={18} />
              </Link>
              <a href="#how-it-works" className="btn-secondary text-base !py-3.5 !px-8 w-full sm:w-auto text-center">
                See How It Works
              </a>
            </motion.div>
          </div>

          {/* Floating cards preview */}
          <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8 }}
            className="max-w-6xl mx-auto mt-20 relative" aria-label="Dashboard preview" role="img">
            <div className="rounded-2xl border border-stone-800 overflow-hidden shadow-2xl" style={{ background: 'linear-gradient(180deg, #1C1917 0%, #0C0A09 100%)' }}>
              <div className="flex items-center gap-2 px-4 py-3 border-b border-stone-800" aria-hidden="true">
                <div className="w-3 h-3 rounded-full bg-stone-700" />
                <div className="w-3 h-3 rounded-full bg-stone-700" />
                <div className="w-3 h-3 rounded-full bg-stone-700" />
                <span className="text-xs text-stone-600 ml-2">dashboard.qrdine.com</span>
              </div>
              <div className="p-6 md:p-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {[
                    { label: "Today's Orders", value: '47', color: 'text-stone-100' },
                    { label: 'Revenue', value: '₹18,400', color: 'text-amber-400' },
                    { label: 'Active Tables', value: '12', color: 'text-emerald-400' },
                    { label: 'Avg. Rating', value: '4.8', color: 'text-amber-300' },
                  ].map((stat, i) => (
                    <div key={i} className="premium-card p-4 text-center">
                      <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                      <div className="text-xs text-stone-500 mt-1">{stat.label}</div>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {['Order #1047 — Table 5', 'Order #1046 — Table 2', 'Order #1045 — Table 8'].map((order, i) => (
                    <div key={i} className="premium-card p-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-stone-200">{order}</p>
                        <p className="text-xs text-stone-500">2 items · ₹580</p>
                      </div>
                      <span className={`w-2.5 h-2.5 rounded-full ${i === 0 ? 'status-dot-new' : i === 1 ? 'status-dot-preparing' : 'status-dot-ready'}`} aria-hidden="true" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ─── Features ─── */}
        <section id="features" className="py-24 px-6 border-t border-stone-800/50" aria-labelledby="features-heading">
          <div className="max-w-7xl mx-auto">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              className="text-center mb-16">
              <h2 id="features-heading" className="text-3xl md:text-4xl font-bold mb-4" style={{ fontFamily: 'Outfit' }}>Everything you need to run orders</h2>
              <p className="text-stone-400 text-lg max-w-2xl mx-auto">From QR-based ordering to real-time dashboards and analytics — we handle the tech so you can focus on the food.</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" role="list">
              {[
                { icon: IconQR, title: 'QR-Based Ordering', desc: 'Customers scan, browse, and order — no app download needed. Per-table QR codes with instant menu access.' },
                { icon: IconZap, title: 'Real-Time Dashboard', desc: 'Live order notifications with Socket.io. See new orders appear instantly, update statuses in one click.' },
                { icon: IconAnalytics, title: 'Detailed Analytics', desc: 'Track revenue, popular items, order trends, and customer insights with beautiful visualizations.' },
                { icon: IconStore, title: 'Multi-Restaurant', desc: 'Manage multiple restaurant locations from one admin panel. Each gets its own menu, tables, and settings.' },
                { icon: IconShield, title: 'Secure Payments', desc: 'Stripe-powered payment processing with PCI-compliant checkout. Support for cards, UPI, and wallets.' },
                { icon: IconGlobe, title: 'Custom Branding', desc: 'Each restaurant gets a branded menu with custom logo, colors, and cover image. Your brand, your experience.' },
              ].map((feature, i) => (
                <motion.article key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}
                  className="premium-card p-6 group" role="listitem">
                  <div className="w-11 h-11 rounded-xl bg-amber-600/10 border border-amber-600/20 flex items-center justify-center mb-4 group-hover:bg-amber-600/20 transition-colors" aria-hidden="true">
                    <feature.icon size={20} className="text-amber-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-stone-100 mb-2">{feature.title}</h3>
                  <p className="text-sm text-stone-400 leading-relaxed">{feature.desc}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* ─── How It Works ─── */}
        <section id="how-it-works" className="py-24 px-6 border-t border-stone-800/50 bg-stone-900/50" aria-labelledby="how-heading">
          <div className="max-w-6xl mx-auto">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              className="text-center mb-16">
              <h2 id="how-heading" className="text-3xl md:text-4xl font-bold mb-4" style={{ fontFamily: 'Outfit' }}>Up and running in minutes</h2>
              <p className="text-stone-400 text-lg">Three simple steps to modernize your restaurant ordering</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8" role="list">
              {[
                { step: '01', title: 'Register & Setup', desc: 'Create your restaurant profile, upload your menu, and customize your brand in minutes.' },
                { step: '02', title: 'Print QR Codes', desc: 'Generate per-table QR codes and place them on your tables. Customers scan to order instantly.' },
                { step: '03', title: 'Receive Orders Live', desc: 'Orders appear on your dashboard in real-time. Update statuses, track payments, and manage everything.' },
              ].map((item, i) => (
                <motion.article key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}
                  className="text-center md:text-left" role="listitem">
                  <div className="text-5xl font-bold text-stone-800 mb-4" style={{ fontFamily: 'Outfit' }} aria-hidden="true">{item.step}</div>
                  <h3 className="text-xl font-semibold text-stone-100 mb-2">Step {item.step}: {item.title}</h3>
                  <p className="text-sm text-stone-400 leading-relaxed">{item.desc}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Pricing ─── */}
        <section id="pricing" className="py-24 px-6 border-t border-stone-800/50" aria-labelledby="pricing-heading">
          <div className="max-w-6xl mx-auto">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              className="text-center mb-16">
              <h2 id="pricing-heading" className="text-3xl md:text-4xl font-bold mb-4" style={{ fontFamily: 'Outfit' }}>Simple, transparent pricing</h2>
              <p className="text-stone-400 text-lg">Start free. Scale when you're ready.</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto" role="list" aria-label="Pricing plans">
              {[
                {
                  name: 'Starter', price: 'Free', period: 'forever',
                  features: ['Up to 20 menu items', '5 tables with QR codes', 'Basic order management', 'Email receipts'],
                  cta: 'Get Started', popular: false
                },
                {
                  name: 'Pro', price: '₹1,999', period: '/month',
                  features: ['Unlimited menu items', 'Unlimited tables', 'Real-time analytics', 'Custom branding', 'Priority support', 'Stripe payments'],
                  cta: 'Start Free Trial', popular: true
                },
                {
                  name: 'Enterprise', price: 'Custom', period: '',
                  features: ['Multi-location support', 'Dedicated account manager', 'Custom integrations', 'SLA guarantee', 'White-label options'],
                  cta: 'Contact Sales', popular: false
                },
              ].map((plan, i) => (
                <motion.article key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}
                  className={`rounded-2xl p-6 relative ${plan.popular ? 'bg-stone-800 border-2 border-amber-600/40 shadow-xl' : 'premium-card'}`}
                  role="listitem" aria-label={`${plan.name} plan — ${plan.price} ${plan.period}`}>
                  {plan.popular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-amber-600 text-xs font-semibold text-white">
                      Most Popular
                    </div>
                  )}
                  <h3 className="text-lg font-semibold text-stone-100 mb-1">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-3xl font-bold text-stone-50" style={{ fontFamily: 'Outfit' }}>{plan.price}</span>
                    <span className="text-sm text-stone-500">{plan.period}</span>
                  </div>
                  <ul className="space-y-3 mb-8" aria-label={`${plan.name} features`}>
                    {plan.features.map((f, j) => (
                      <li key={j} className="flex items-center gap-2 text-sm text-stone-300">
                        <IconCheck size={16} className="text-amber-500 shrink-0" aria-hidden="true" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link to="/restaurant/register"
                    className={`block text-center py-3 rounded-xl font-semibold text-sm transition-all ${plan.popular ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-lg' : 'bg-stone-700 hover:bg-stone-600 text-stone-200'}`}
                    aria-label={`${plan.cta} — ${plan.name} plan`}>
                    {plan.cta}
                  </Link>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* ─── CTA ─── */}
        <section className="py-24 px-6 border-t border-stone-800/50" aria-label="Call to action">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ fontFamily: 'Outfit' }}>Ready to transform your restaurant?</h2>
            <p className="text-stone-400 text-lg mb-8">Join hundreds of restaurants already using QR Dine to modernize their ordering experience.</p>
            <Link to="/restaurant/register" className="btn-primary text-base !py-3.5 !px-8 inline-flex items-center gap-2">
              Get Started for Free <IconArrowRight size={18} />
            </Link>
          </motion.div>
        </section>
      </main>

      {/* ─── Footer ─── */}
      <footer className="border-t border-stone-800/50 py-12 px-6" role="contentinfo">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center" aria-hidden="true">
              <IconQR size={14} className="text-white" />
            </div>
            <span className="text-sm font-semibold" style={{ fontFamily: 'Outfit' }}>QR Dine</span>
          </div>
          <nav className="flex items-center gap-6 text-sm text-stone-500" aria-label="Footer navigation">
            <Link to="/admin/login" className="hover:text-stone-300 transition-colors">Admin</Link>
            <Link to="/restaurant/login" className="hover:text-stone-300 transition-colors">Restaurant Login</Link>
            <a href="#features" className="hover:text-stone-300 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-stone-300 transition-colors">Pricing</a>
          </nav>
          <p className="text-xs text-stone-600">© {new Date().getFullYear()} QR Dine. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
