import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'glass-nav py-4' : 'py-8'}`}>
      <div className="container mx-auto px-6 flex justify-between items-center text-sm font-mono tracking-widest uppercase">
        <a href="#hero" className="font-bold text-lg font-serif tracking-normal lowercase text-academic-primary">
          Res<span className="italic text-academic-accent">D</span>ata.
        </a>

        <div className="hidden md:flex gap-12 text-[#888]">
          <a href="#fb-tool" className="hover:text-academic-accent transition-colors">Facebook Data Tool</a>
        </div>

        <button className="md:hidden">
          <Menu size={20} />
        </button>
      </div>
    </nav>
  );
}
