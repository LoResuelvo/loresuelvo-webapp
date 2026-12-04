import { Container } from "@/components/shared/Container";

export default function Footer() {
  return (
    <footer className="border-t border-transparent bg-transparent mt-auto relative z-10">
      <Container className="py-8 text-center text-sm font-semibold text-muted-foreground/70">
        LoResuelvo &copy;2026 Todos los derechos reservados
      </Container>
    </footer>
  );
}
