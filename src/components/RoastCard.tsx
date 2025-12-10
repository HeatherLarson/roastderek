import { formatDistanceToNow } from 'date-fns';
import { Flame, Zap, Crown } from 'lucide-react';
import { nip19 } from 'nostr-tools';
import { Link } from 'react-router-dom';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { NoteContent } from '@/components/NoteContent';
import { ZapButton } from '@/components/ZapButton';
import { useAuthor } from '@/hooks/useAuthor';
import { genUserName } from '@/lib/genUserName';
import type { RoastWithZaps } from '@/hooks/useRoasts';
import { cn } from '@/lib/utils';

interface RoastCardProps {
  roast: RoastWithZaps;
  rank?: number;
  isTopRoast?: boolean;
  className?: string;
}

export function RoastCard({ roast, rank, isTopRoast = false, className }: RoastCardProps) {
  const { event, totalSats, zapCount } = roast;
  const author = useAuthor(event.pubkey);
  const metadata = author.data?.metadata;

  const displayName = metadata?.name ?? genUserName(event.pubkey);
  const npub = nip19.npubEncode(event.pubkey);
  const timeAgo = formatDistanceToNow(event.created_at * 1000, { addSuffix: true });

  return (
    <Card 
      className={cn(
        'overflow-hidden transition-all duration-300 hover:scale-[1.02]',
        isTopRoast 
          ? 'border-2 border-orange-400/50 bg-gradient-to-br from-purple-900/40 via-card to-orange-900/30 animate-glow' 
          : 'border-purple-500/20 hover:border-purple-500/40 bg-card/80 backdrop-blur-sm',
        className
      )}
    >
      <CardContent className={cn('pt-6', isTopRoast ? 'pb-6' : 'pb-4')}>
        {/* Header with rank and author info */}
        <div className="flex items-start gap-4">
          {/* Rank badge */}
          {rank !== undefined && (
            <div className={cn(
              'flex-shrink-0 flex items-center justify-center rounded-full font-bold',
              isTopRoast 
                ? 'w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 text-white text-xl shadow-lg shadow-orange-500/30' 
                : 'w-8 h-8 bg-purple-600/20 text-purple-400 text-sm'
            )}>
              {rank === 1 ? <Crown className="w-6 h-6" /> : `#${rank}`}
            </div>
          )}

          {/* Author info */}
          <Link to={`/${npub}`} className="flex items-center gap-3 flex-1 min-w-0 group">
            <Avatar className={cn(
              'border-2 transition-transform group-hover:scale-105',
              isTopRoast ? 'h-14 w-14 border-orange-400' : 'h-10 w-10 border-purple-500/30'
            )}>
              <AvatarImage src={metadata?.picture} alt={displayName} />
              <AvatarFallback className="bg-purple-600 text-white">
                {displayName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className={cn(
                'font-semibold truncate group-hover:text-purple-400 transition-colors',
                isTopRoast ? 'text-lg' : 'text-base'
              )}>
                {displayName}
              </p>
              <p className="text-sm text-muted-foreground">{timeAgo}</p>
            </div>
          </Link>

          {/* Zap stats */}
          <div className="flex flex-col items-end gap-1">
            <div className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full',
              totalSats > 0 
                ? 'bg-orange-500/20 text-orange-400' 
                : 'bg-muted text-muted-foreground'
            )}>
              <Zap className={cn('h-4 w-4', totalSats > 0 && 'fill-current')} />
              <span className="font-bold text-sm">
                {totalSats > 0 ? totalSats.toLocaleString() : 0}
              </span>
            </div>
            {zapCount > 0 && (
              <span className="text-xs text-muted-foreground">
                {zapCount} zap{zapCount !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>

        {/* Roast content */}
        <div className={cn(
          'mt-4 rounded-xl p-4',
          isTopRoast 
            ? 'bg-gradient-to-r from-purple-900/30 to-orange-900/20 border border-purple-500/20' 
            : 'bg-muted/50'
        )}>
          <div className="flex gap-2">
            <Flame className={cn(
              'h-5 w-5 flex-shrink-0 mt-0.5',
              isTopRoast ? 'text-orange-400 animate-flame' : 'text-purple-400'
            )} />
            <NoteContent 
              event={event} 
              className={cn(
                'text-foreground leading-relaxed',
                isTopRoast ? 'text-lg' : 'text-base'
              )} 
            />
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-4 flex items-center justify-end">
          <ZapButton 
            target={event} 
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-full transition-all',
              'bg-gradient-to-r from-purple-600 to-orange-500 text-white',
              'hover:from-purple-500 hover:to-orange-400 hover:shadow-lg hover:shadow-purple-500/25',
              'cursor-pointer'
            )}
            showCount={false}
          />
        </div>
      </CardContent>
    </Card>
  );
}
