import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { placeholderImages } from '@/lib/placeholder-images';
import { CrownIcon } from '@/components/icons';

export default function Home() {
  const heroImage = placeholderImages.find((img) => img.id === 'landing-hero');

  return (
    <div className="flex flex-col min-h-screen">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
          <CrownIcon className="w-8 h-8 text-primary" />
          Sandy's Rewardful Tasks
        </h1>
      </header>
      <main className="flex-grow flex items-center">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 text-center md:text-left">
              <h2 className="text-4xl md:text-6xl font-extrabold text-foreground tracking-tight">
                Welcome to Your <span className="text-primary">Magical</span>{' '}
                Task Adventure!
              </h2>
              <p className="text-lg text-muted-foreground">
                Every task is a step towards a new reward. Let's make today
                awesome, Sandy!
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <Button asChild size="lg" className="font-bold">
                  <Link href="/tasks">
                    My Tasks <ArrowRight className="ml-2" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary" className="font-bold">
                  <Link href="/admin/login">
                    <Lock className="mr-2" /> Mom's Dashboard
                  </Link>
                </Button>
              </div>
            </div>
            <div className="flex justify-center">
              {heroImage && (
                <Card className="overflow-hidden rounded-2xl shadow-2xl w-full max-w-md">
                   <CardContent className="p-0">
                    <Image
                      src={heroImage.imageUrl}
                      alt={heroImage.description}
                      width={600}
                      height={600}
                      className="object-cover"
                      data-ai-hint={heroImage.imageHint}
                      priority
                    />
                   </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
      <footer className="py-4 text-center text-muted-foreground">
        <p>Made with ❤️ for the best daughter in the world.</p>
      </footer>
    </div>
  );
}
