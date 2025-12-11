import { useNostr } from '@nostrify/react';
import { useQuery } from '@tanstack/react-query';
import type { NostrEvent } from '@nostrify/nostrify';
import { nip57 } from 'nostr-tools';

// Derek's pubkey (from npub18ams6ewn5aj2n3wt2qawzglx9mr4nzksxhvrdc4gzrecw7n5tvjqctp424)
export const DEREK_PUBKEY = '3f770d65d3a764a9c5cb503ae123e62ec7598ad035d836e2a810f3877a745b24';

// Common case variations of the roast hashtag that people are likely to use
export const ROAST_TAGS = [
  'roastderek',
  'RoastDerek',
  'roastDerek',
  'ROASTDEREK',
  'Roastderek',
  'roastDEREK',
  'RoastDEREK',
  'ROASTDerek',
  'ROASTderek',
  'ROAST_DEREK',
  'Roast_Derek',
  'roast_derek',
];

export interface RoastWithZaps {
  event: NostrEvent;
  totalSats: number;
  zapCount: number;
}

export function useRoasts() {
  const { nostr } = useNostr();

  return useQuery<RoastWithZaps[]>({
    queryKey: ['roasts', DEREK_PUBKEY, 'roastderek'],
    queryFn: async (c) => {
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(10000)]);

      // Query for kind 1 notes with the roast tag (any case variation)
      // Build filters for all tag variations - both with and without Derek mention
      const tagFilters = ROAST_TAGS.flatMap(tag => [
        // With Derek mention
        {
          kinds: [1],
          '#t': [tag],
          '#p': [DEREK_PUBKEY],
          limit: 100,
        },
        // Without Derek mention (in case they forgot to tag him)
        {
          kinds: [1],
          '#t': [tag],
          limit: 100,
        },
      ]);

      // Also query for posts that p-tag Derek (in case hashtag wasn't added as a t-tag)
      const mentionFilter = {
        kinds: [1],
        '#p': [DEREK_PUBKEY],
        limit: 500,
      };

      const [tagResults, mentionResults] = await Promise.all([
        nostr.query(tagFilters, { signal }),
        nostr.query([mentionFilter], { signal }),
      ]);

      // Filter mention results to only include those that are actual roasts/birthday wishes
      // Posts that p-tag Derek AND contain birthday-related content are included
      const roastMentions = mentionResults.filter(e => {
        const content = e.content.toLowerCase();

        // Always include if it has roastderek hashtag
        if (content.includes('roastderek') || content.includes('roast derek') || content.includes('#roastderek')) {
          return true;
        }

        // Include if it mentions roast and derek
        if (content.includes('roast') && content.includes('derek')) {
          return true;
        }

        // Include if it mentions 46 and derek
        if (content.includes('46') && content.includes('derek')) {
          return true;
        }

        // Include if it's a birthday wish (post already p-tags Derek)
        // "happy birthday" or just "birthday" with the p-tag is enough
        if (content.includes('happy birthday') || content.includes('happybirthday')) {
          return true;
        }

        // Include if it mentions derek ross and birthday
        if (content.includes('derek ross') && content.includes('birthday')) {
          return true;
        }

        // Include if it has birthday and the HeatherMadeMeDoIt tag or similar roast indicators
        if (content.includes('birthday') && (content.includes('heathermademedoit') || content.includes('roast'))) {
          return true;
        }

        return false;
      });

      const roastEvents = [...tagResults, ...roastMentions];

      if (roastEvents.length === 0) {
        return [];
      }

      // Deduplicate events by ID (in case same event matches multiple filters)
      const uniqueEvents = Array.from(
        new Map(roastEvents.map(e => [e.id, e])).values()
      );

      // Get all event IDs to query zaps
      const eventIds = uniqueEvents.map(e => e.id);

      // Query zaps for all roast events
      const zapEvents = await nostr.query([
        {
          kinds: [9735],
          '#e': eventIds,
        }
      ], { signal });

      // Calculate zap totals for each roast
      const zapTotals = new Map<string, { totalSats: number; zapCount: number }>();

      for (const zap of zapEvents) {
        const eventTag = zap.tags.find(([name]) => name === 'e')?.[1];
        if (!eventTag) continue;

        let sats = 0;

        // Try amount tag first
        const amountTag = zap.tags.find(([name]) => name === 'amount')?.[1];
        if (amountTag) {
          const millisats = parseInt(amountTag);
          sats = Math.floor(millisats / 1000);
        } else {
          // Try bolt11
          const bolt11Tag = zap.tags.find(([name]) => name === 'bolt11')?.[1];
          if (bolt11Tag) {
            try {
              sats = nip57.getSatoshisAmountFromBolt11(bolt11Tag);
            } catch {
              // Try description
              const descriptionTag = zap.tags.find(([name]) => name === 'description')?.[1];
              if (descriptionTag) {
                try {
                  const zapRequest = JSON.parse(descriptionTag);
                  const requestAmountTag = zapRequest.tags?.find(([name]: string[]) => name === 'amount')?.[1];
                  if (requestAmountTag) {
                    sats = Math.floor(parseInt(requestAmountTag) / 1000);
                  }
                } catch {
                  // Ignore parsing errors
                }
              }
            }
          }
        }

        const current = zapTotals.get(eventTag) || { totalSats: 0, zapCount: 0 };
        zapTotals.set(eventTag, {
          totalSats: current.totalSats + sats,
          zapCount: current.zapCount + 1,
        });
      }

      // Combine events with their zap data
      const roastsWithZaps: RoastWithZaps[] = uniqueEvents.map(event => {
        const zapData = zapTotals.get(event.id) || { totalSats: 0, zapCount: 0 };
        return {
          event,
          totalSats: zapData.totalSats,
          zapCount: zapData.zapCount,
        };
      });

      // Sort by total sats (most zapped first), then by created_at (newest first) for ties
      roastsWithZaps.sort((a, b) => {
        if (b.totalSats !== a.totalSats) {
          return b.totalSats - a.totalSats;
        }
        return b.event.created_at - a.event.created_at;
      });

      return roastsWithZaps;
    },
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 15000, // Consider data stale after 15 seconds
  });
}

export function useTopRoast() {
  const { data: roasts, ...rest } = useRoasts();

  return {
    data: roasts?.[0] ?? null,
    ...rest,
  };
}
