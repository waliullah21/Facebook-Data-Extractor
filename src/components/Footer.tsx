export default function Footer() {
  return (
    <footer className="py-12 border-t border-academic-border bg-academic-bg italic font-serif">
      <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6 text-[11px] text-academic-muted uppercase tracking-[0.2em] font-mono not-italic">
        <p>© {new Date().getFullYear()} ResData Research Tool. All Rights Reserved.</p>
        <div className="flex gap-8">
          <a href="#" className="hover:text-academic-accent transition-colors">Documentation</a>
          <a href="#" className="hover:text-academic-accent transition-colors">Privacy Policy</a>
        </div>
      </div>
    </footer>
  );
}
