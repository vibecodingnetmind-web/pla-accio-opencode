const Footer = () => {
  return (
    <footer className="bg-foreground text-primary-foreground mt-12">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <p className="text-sm font-semibold">Pla d'Acció Col·lectiu</p>
            <p className="text-xs opacity-60 mt-1">
              Eina per a la recollida de plans d'acció en esdeveniments i tallers
            </p>
          </div>
          <div className="flex items-center gap-6">
            <a href="https://ctti.gencat.cat" target="_blank" rel="noopener noreferrer" className="opacity-80 hover:opacity-100 transition-opacity">
              <img src="/logo-ctti.png" alt="CTTI" className="h-10 w-auto" />
            </a>
            <a href="https://www.netmind.es" target="_blank" rel="noopener noreferrer" className="opacity-80 hover:opacity-100 transition-opacity">
              <img src="/logo-netmind.jpg" alt="Netmind" className="h-8 w-auto" />
            </a>
          </div>
        </div>
        <div className="border-t border-primary-foreground/20 mt-6 pt-4 text-center text-xs opacity-50">
          © {new Date().getFullYear()} Generalitat de Catalunya · CTTI · Netmind
        </div>
      </div>
    </footer>
  );
};

export default Footer;
