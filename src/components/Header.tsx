import { Link } from "react-router-dom";
import { store } from "@/store/actionPlanStore";

const Header = () => {
  const currentName = store.getStoredName();
  const eventId = store.getStoredEventId();
  const isFac = store.isFacilitator();

  return (
    <header className="border-b border-border bg-background sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-4">
            <div className="h-8 w-auto flex items-center gap-3">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="32" height="32" rx="4" fill="hsl(0, 78%, 38%)"/>
                <path d="M8 16C8 11.5817 11.5817 8 16 8C20.4183 8 24 11.5817 24 16" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                <path d="M24 16C24 20.4183 20.4183 24 16 24" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="16" cy="16" r="2" fill="white"/>
              </svg>
              <div className="leading-tight">
                <span className="font-semibold text-foreground text-sm md:text-base block">
                  Generalitat de Catalunya
                </span>
                <span className="text-xs text-muted-foreground hidden sm:block">
                  Pla d'Acció Col·lectiu
                </span>
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-3">
              <img src="/logo-ctti.png" alt="CTTI" className="h-8 w-auto" />
              <img src="/logo-netmind.jpg" alt="Netmind" className="h-6 w-auto" />
            </div>
            {currentName && eventId && (
              <div className="text-xs text-muted-foreground hidden sm:block">
                <span className="font-medium text-foreground">{currentName}</span>
                {isFac && <span className="ml-1 text-primary">· Facilitador/a</span>}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
