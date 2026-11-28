import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import CookieBanner from './components/CookieBanner.jsx';

import Home from './pages/Home.jsx';
import Events from './pages/Events.jsx';
import EventDetail from './pages/EventDetail.jsx';
import Calendar from './pages/Calendar.jsx';
import Locations from './pages/Locations.jsx';
import LocationDetail from './pages/LocationDetail.jsx';
import Promenada from './pages/Promenada.jsx';
import MapPage from './pages/MapPage.jsx';
import Faq from './pages/Faq.jsx';
import HowToGet from './pages/HowToGet.jsx';
import News from './pages/News.jsx';
import Article from './pages/Article.jsx';
import Contact from './pages/Contact.jsx';
import BusinessContact from './pages/BusinessContact.jsx';
import About from './pages/About.jsx';
import Careers from './pages/Careers.jsx';
import JobDetail from './pages/JobDetail.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderConfirmation from './pages/OrderConfirmation.jsx';
import Auth from './pages/Auth.jsx';
import Profile from './pages/Profile.jsx';
import Legal from './pages/Legal.jsx';
import Accessibility from './pages/Accessibility.jsx';
import NotFound from './pages/NotFound.jsx';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/event/:slug" element={<EventDetail />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/locations" element={<Locations />} />
          <Route path="/location/promenada" element={<Navigate to="/promenada" replace />} />
          <Route path="/location/:slug" element={<LocationDetail />} />
          <Route path="/promenada" element={<Promenada />} />
          <Route path="/harta" element={<MapPage />} />
          <Route path="/intrebari-frecvente" element={<Faq />} />
          <Route path="/cum-ajungi" element={<HowToGet />} />
          <Route path="/noutati" element={<News />} />
          <Route path="/article/:slug" element={<Article />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/contact/business" element={<BusinessContact />} />
          <Route path="/despre" element={<About />} />
          <Route path="/cariere" element={<Careers />} />
          <Route path="/cariere/:slug" element={<JobDetail />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/comanda/:id" element={<OrderConfirmation />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/profil" element={<Profile />} />
          <Route path="/profile" element={<Navigate to="/profil" replace />} />
          <Route path="/legal/:slug" element={<Legal />} />
          <Route path="/pers-dizabilitati" element={<Accessibility />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <CartDrawer />
      <CookieBanner />
    </>
  );
}
