import { useSeoMeta } from '@unhead/react';
import { Flame, Sparkles, Zap, Cake, Crown, PartyPopper } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { LoginArea } from '@/components/auth/LoginArea';
import { RoastCard } from '@/components/RoastCard';
import { RoastForm } from '@/components/RoastForm';
import { NoteContent } from '@/components/NoteContent';
import { ZapButton } from '@/components/ZapButton';
import { useRoasts, useTopRoast, DEREK_PUBKEY } from '@/hooks/useRoasts';
import { useAuthor } from '@/hooks/useAuthor';
import { genUserName } from '@/lib/genUserName';
import { nip19 } from 'nostr-tools';
import { Link } from 'react-router-dom';

// Host information (Heather Larson)
const HOST_PUBKEY = '9fce3aea32b35637838fb45b75be32595742e16bb3e4742cc82bb3d50f9087e6';

function HeroSection() {
  const { data: topRoast, isLoading: topLoading } = useTopRoast();
  const derek = useAuthor(DEREK_PUBKEY);
  const topRoastAuthor = useAuthor(topRoast?.event.pubkey);

  const derekMetadata = derek.data?.metadata;
  const topAuthorMeta = topRoastAuthor.data?.metadata;

  return (
    <section className="relative min-h-[90vh] flex flex-col items-center justify-center overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 gradient-festive" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/40 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-orange-900/30 via-transparent to-transparent" />

      {/* Floating decorative elements */}
      <div className="absolute top-20 left-10 text-purple-400/20 animate-float" style={{ animationDelay: '0s' }}>
        <Flame className="w-24 h-24" />
      </div>
      <div className="absolute top-40 right-20 text-orange-400/20 animate-float" style={{ animationDelay: '2s' }}>
        <Sparkles className="w-16 h-16" />
      </div>
      <div className="absolute bottom-40 left-20 text-purple-400/20 animate-float" style={{ animationDelay: '1s' }}>
        <PartyPopper className="w-20 h-20" />
      </div>
      <div className="absolute bottom-20 right-10 text-orange-400/20 animate-float" style={{ animationDelay: '3s' }}>
        <Cake className="w-24 h-24" />
      </div>

      {/* Main content */}
      <div className="relative z-10 container mx-auto px-4 py-12 text-center">
        {/* Birthday badge */}
        <div className="mb-6 animate-bounce-in">
          <Badge className="bg-gradient-to-r from-purple-600 to-orange-500 text-white text-lg px-6 py-2 rounded-full shadow-lg shadow-purple-500/30">
            <Cake className="w-5 h-5 mr-2" />
            December 11th, 2025 • Turning 46! 🎉
          </Badge>
        </div>

        {/* Title */}
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-4 animate-slide-up">
          <span className="text-gradient">ROAST</span>
          <br />
          <span className="text-white">DEREK ROSS</span>
        </h1>

        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-purple-200/80 mb-8 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
          The <span className="text-orange-400 font-semibold">"Nostr CEO"</span> is turning 46!
          <br />
          Let's celebrate by absolutely destroying him. 🔥
        </p>

        {/* Derek's avatar and info */}
        <div className="flex flex-col items-center gap-6 mb-12 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <div className="relative">
            <div className="absolute -inset-2 bg-gradient-to-r from-purple-600 to-orange-500 rounded-full blur-lg opacity-60 animate-pulse-glow" />
            <Avatar className="relative h-32 w-32 md:h-40 md:w-40 border-4 border-purple-400 shadow-2xl">
              <AvatarImage src={derekMetadata?.picture} alt="Derek Ross" />
              <AvatarFallback className="bg-purple-600 text-white text-4xl">DR</AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-2 -right-2 bg-orange-500 rounded-full p-2 shadow-lg">
              <Crown className="w-6 h-6 text-white" />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">{derekMetadata?.name ?? 'Derek Ross'}</h2>
            <p className="text-purple-300">@derekross@grownostr.org</p>
            <p className="text-sm text-purple-400/80 mt-2 max-w-md">
              {derekMetadata?.about?.split('\n')[0] ?? '"The purple pill helps the orange pill go down."'}
            </p>
          </div>
        </div>

        {/* Top Roast Section */}
        <div className="max-w-3xl mx-auto mb-8 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center justify-center gap-2 mb-6">
            <Crown className="w-8 h-8 text-orange-400" />
            <h3 className="text-2xl md:text-3xl font-bold text-white">Top Roast</h3>
            <Crown className="w-8 h-8 text-orange-400" />
          </div>

          {topLoading ? (
            <Card className="border-2 border-orange-400/50 bg-gradient-to-br from-purple-900/40 via-card to-orange-900/30">
              <CardContent className="pt-6 pb-6">
                <div className="flex items-start gap-4">
                  <Skeleton className="h-14 w-14 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <Skeleton className="h-8 w-24 rounded-full" />
                </div>
                <div className="mt-4 p-4 rounded-xl bg-muted/30">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4 mt-2" />
                </div>
              </CardContent>
            </Card>
          ) : topRoast ? (
            <Card className="border-2 border-orange-400/50 bg-gradient-to-br from-purple-900/40 via-card to-orange-900/30 animate-glow overflow-hidden">
              <CardContent className="pt-6 pb-6">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-lg shadow-orange-500/30">
                    <Crown className="w-8 h-8" />
                  </div>
                  <Link
                    to={`/${nip19.npubEncode(topRoast.event.pubkey)}`}
                    className="flex items-center gap-3 flex-1 min-w-0 group"
                  >
                    <Avatar className="h-14 w-14 border-2 border-orange-400 transition-transform group-hover:scale-105">
                      <AvatarImage src={topAuthorMeta?.picture} alt={topAuthorMeta?.name} />
                      <AvatarFallback className="bg-purple-600 text-white">
                        {(topAuthorMeta?.name ?? genUserName(topRoast.event.pubkey)).slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-lg font-semibold text-white truncate group-hover:text-purple-400 transition-colors">
                        {topAuthorMeta?.name ?? genUserName(topRoast.event.pubkey)}
                      </p>
                      <p className="text-sm text-muted-foreground">Reigning Roast Champion</p>
                    </div>
                  </Link>
                  <div className="flex flex-col items-end gap-1">
                    <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-orange-500/30 text-orange-300">
                      <Zap className="h-5 w-5 fill-current" />
                      <span className="font-bold text-lg">
                        {topRoast.totalSats.toLocaleString()}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {topRoast.zapCount} zap{topRoast.zapCount !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>

                <div className="mt-6 rounded-xl p-5 bg-gradient-to-r from-purple-900/40 to-orange-900/30 border border-orange-400/30">
                  <div className="flex gap-3">
                    <Flame className="h-6 w-6 flex-shrink-0 text-orange-400 animate-flame mt-0.5" />
                    <NoteContent
                      event={topRoast.event}
                      className="text-white text-lg leading-relaxed"
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-center">
                  <ZapButton
                    target={topRoast.event}
                    className="flex items-center gap-2 px-6 py-3 rounded-full transition-all bg-gradient-to-r from-orange-500 to-purple-600 text-white hover:from-orange-400 hover:to-purple-500 hover:shadow-lg hover:shadow-orange-500/30 font-semibold cursor-pointer"
                    showCount={false}
                  />
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-2 border-purple-500/30 bg-purple-900/20">
              <CardContent className="py-12 text-center">
                <Flame className="w-16 h-16 mx-auto text-purple-400/50 mb-4" />
                <p className="text-xl text-purple-300">No roasts yet! Be the first to roast Derek! 🔥</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Scroll indicator */}
        <div className="animate-bounce mt-8">
          <div className="w-6 h-10 border-2 border-purple-400/50 rounded-full mx-auto flex justify-center">
            <div className="w-1.5 h-3 bg-purple-400 rounded-full mt-2 animate-pulse" />
          </div>
        </div>
      </div>
    </section>
  );
}

function HostSection() {
  const host = useAuthor(HOST_PUBKEY);
  const hostMeta = host.data?.metadata;
  const npub = nip19.npubEncode(HOST_PUBKEY);

  return (
    <div className="text-center py-8 border-b border-purple-500/20">
      <p className="text-muted-foreground mb-3">Roast hosted by</p>
      <Link to={`/${npub}`} className="inline-flex items-center gap-3 group">
        <Avatar className="h-12 w-12 border-2 border-purple-500/50 group-hover:border-purple-400 transition-colors">
          <AvatarImage src={hostMeta?.picture} alt={hostMeta?.name} />
          <AvatarFallback className="bg-purple-600 text-white">HL</AvatarFallback>
        </Avatar>
        <div className="text-left">
          <p className="font-semibold text-foreground group-hover:text-purple-400 transition-colors">
            {hostMeta?.name ?? 'Heather Larson'}
          </p>
          <p className="text-sm text-muted-foreground">@heather@nostrplebs.com</p>
        </div>
      </Link>
    </div>
  );
}

function RoastFeed() {
  const { data: roasts, isLoading, error } = useRoasts();

  return (
    <section className="py-16 bg-gradient-to-b from-background to-purple-950/20">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-center gap-3 mb-12">
          <Flame className="w-8 h-8 text-orange-400" />
          <h2 className="text-3xl md:text-4xl font-bold text-center">
            <span className="text-gradient">All Roasts</span>
          </h2>
          <Flame className="w-8 h-8 text-orange-400" />
        </div>

        {/* Roast Form */}
        <div className="max-w-2xl mx-auto mb-12">
          <RoastForm />
        </div>

        {/* Roasts list */}
        <div className="max-w-2xl mx-auto space-y-6">
          {isLoading ? (
            // Skeleton loading state
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="border-purple-500/20">
                <CardContent className="pt-6 pb-4">
                  <div className="flex items-start gap-4">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-8 w-20 rounded-full" />
                  </div>
                  <div className="mt-4 p-4 rounded-xl bg-muted/30">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3 mt-2" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : error ? (
            <Card className="border-destructive/50">
              <CardContent className="py-12 text-center">
                <p className="text-destructive">Failed to load roasts. Please try again later.</p>
              </CardContent>
            </Card>
          ) : roasts && roasts.length > 0 ? (
            roasts.map((roast, index) => (
              <RoastCard
                key={roast.event.id}
                roast={roast}
                rank={index + 1}
                isTopRoast={index === 0}
              />
            ))
          ) : (
            <Card className="border-dashed border-purple-500/30">
              <CardContent className="py-16 text-center">
                <Flame className="w-16 h-16 mx-auto text-purple-400/30 mb-4" />
                <p className="text-xl text-muted-foreground mb-2">No roasts yet!</p>
                <p className="text-muted-foreground">Be the first to roast Derek and claim the crown! 👑</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="py-12 border-t border-purple-500/20 bg-purple-950/30">
      <div className="container mx-auto px-4">
        <HostSection />

        <div className="text-center mt-8 space-y-4">
          <p className="text-muted-foreground">
            Made with 🔥 and 💜 for Derek's 46th Birthday
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <span>Vibed with</span>
            <a
              href="https://shakespeare.diy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 transition-colors font-medium"
            >
              Shakespeare
            </a>
          </div>
          <p className="text-xs text-muted-foreground/60">
            All roasts are published to Nostr as kind 1 events with #roastderek
          </p>
        </div>
      </div>
    </footer>
  );
}

function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-purple-500/20">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-purple-600 to-orange-500">
              <Flame className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg">
              <span className="text-gradient">Roast</span>
              <span className="text-foreground">Derek</span>
            </span>
          </div>
          <LoginArea className="max-w-60" />
        </div>
      </div>
    </header>
  );
}

const Index = () => {
  useSeoMeta({
    title: "🔥 Roast Derek Ross - Happy 46th Birthday!",
    description: "Join us in roasting the 'Nostr CEO' Derek Ross on his 46th birthday! Log in with Nostr to drop your best roast and zap your favorites.",
    ogTitle: "🔥 Roast Derek Ross - Happy 46th Birthday!",
    ogDescription: "The Nostr CEO is turning 46! Drop your best roast and zap your favorites.",
    ogImage: "https://roast-derek.shakespeare.wtf/og-image.jpg",
    ogType: "website",
    ogUrl: "https://roast-derek.shakespeare.wtf",
    twitterCard: "summary_large_image",
    twitterTitle: "🔥 Roast Derek Ross - Happy 46th Birthday!",
    twitterDescription: "The Nostr CEO is turning 46! Drop your best roast and zap your favorites.",
    twitterImage: "https://roast-derek.shakespeare.wtf/og-image.jpg",
  });

  return (
    <div className="min-h-screen dark">
      <Header />
      <main className="pt-16">
        <HeroSection />
        <RoastFeed />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
