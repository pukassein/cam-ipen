import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { INSTITUTIONAL_INFO } from '../../data/staticContent';
import { InstitutionalLogoSlot } from '../ui/InstitutionalLogos';

export const PublicLayout: React.FC = () => {
  const { activeRole } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navItems = [
    { to: '/', label: 'Início' },
    { to: '/equipamentos', label: 'Equipamentos' },
    { to: '/normas', label: 'Normas de Utilização' },
    { to: '/historia-equipe', label: 'História e Equipe' },
    { to: '/contato', label: 'Contato' },
  ];

  const accountAction =
    activeRole === 'admin'
      ? { to: '/admin', label: 'Administração' }
      : activeRole === 'user'
      ? { to: '/usuario', label: 'Meus agendamentos' }
      : { to: '/login', label: 'Entrar' };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Clean single-row 3-zone header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-[#0a2540] whitespace-nowrap shrink-0"
          >
            CAM · IPEN
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600" aria-label="Navegação principal">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 transition-colors hover:text-[#0a2540] ${
                    isActive ? 'text-[#0a2540] font-semibold' : ''
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={accountAction.to}
              className="hidden sm:inline-flex items-center justify-center border border-slate-300 bg-white px-4 py-1.5 text-xs font-medium text-[#0a2540] transition-colors hover:border-[#0a2540] hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {accountAction.label}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="inline-flex h-11 w-11 items-center justify-center text-slate-700 hover:bg-slate-100 md:hidden"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <nav className="flex flex-col space-y-1 text-sm">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center px-3 py-2 font-medium ${
                      isActive ? 'bg-slate-100 text-[#0a2540]' : 'text-slate-700'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to={accountAction.to}
                className="mt-2 flex min-h-11 items-center justify-center border border-slate-300 px-3 py-2 text-center font-medium text-[#0a2540]"
              >
                {accountAction.label}
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <InstitutionalLogoSlot label="IPEN" sublabel="Logotipo oficial" compact />
                <InstitutionalLogoSlot label="CNEN" sublabel="Logotipo oficial" compact />
              </div>
              <div className="text-xs text-slate-600 space-y-1">
                <p className="font-display font-semibold text-[#0a2540]">
                  {INSTITUTIONAL_INFO.central_name}
                </p>
                <p>
                  {INSTITUTIONAL_INFO.institution_name} · {INSTITUTIONAL_INFO.affiliation_acronym}
                </p>
                <p>{INSTITUTIONAL_INFO.address}</p>
                <p className="tabular-nums">
                  {INSTITUTIONAL_INFO.phone} ·{' '}
                  <a href={`mailto:${INSTITUTIONAL_INFO.email}`} className="text-[#0e7490] hover:underline">
                    {INSTITUTIONAL_INFO.email}
                  </a>
                </p>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2 text-xs text-slate-600">
              <p className="font-semibold text-slate-900">Navegação</p>
              <ul className="space-y-1.5">
                {navItems.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="hover:text-[#0a2540] hover:underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2 text-xs text-slate-600">
              <p className="font-semibold text-slate-900">Acesso</p>
              <ul className="space-y-1.5">
                <li>
                  <Link to="/login" className="hover:text-[#0a2540] hover:underline">
                    Entrar
                  </Link>
                </li>
                <li>
                  <Link to="/usuario" className="hover:text-[#0a2540] hover:underline">
                    Área do Usuário
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-[#0a2540] hover:underline">
                    Administração
                  </Link>
                </li>
                <li>
                  <a
                    href={INSTITUTIONAL_INFO.previous_website_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#0e7490] hover:underline"
                  >
                    Website anterior
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-5 text-xs text-slate-500 flex flex-col sm:flex-row justify-between gap-2">
            <span>© {new Date().getFullYear()} CAM-IPEN/CNEN</span>
            <span>Central de Análises Multiusuário</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
