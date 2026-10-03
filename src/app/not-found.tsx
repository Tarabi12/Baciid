import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section>
      <Container className="flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
        <p className="font-display text-7xl italic text-plum-700">404</p>
        <h1 className="mt-4 text-balance text-3xl font-semibold sm:text-4xl">
          This page couldn&apos;t be found.
        </h1>
        <p className="mt-4 max-w-md text-pretty text-muted-foreground">
          The page you're looking for may have moved or no longer exists. Let's get you back
          on track.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button href="/" withArrow>
            Back to Home
          </Button>
          <Button href="/contact" variant="outline">
            Contact Us
          </Button>
        </div>
      </Container>
    </section>
  );
}
