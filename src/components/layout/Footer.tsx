export function Footer() {
  return (
    <footer className="border-t border-border py-6 text-center text-xs text-muted">
      <p>
        For licensed clinicians only. Not a substitute for professional medical judgment.
      </p>
      <p className="mt-1">© {new Date().getFullYear()} AI Medical Assistant</p>
    </footer>
  );
}
