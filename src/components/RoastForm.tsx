import { useState } from 'react';
import { Flame, Send, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useNostrPublish } from '@/hooks/useNostrPublish';
import { useToast } from '@/hooks/useToast';
import { LoginArea } from '@/components/auth/LoginArea';
import { DEREK_PUBKEY } from '@/hooks/useRoasts';

// Use lowercase for the tag when publishing (standard convention)
const ROAST_TAG = 'roastderek';
import { useQueryClient } from '@tanstack/react-query';

export function RoastForm() {
  const [content, setContent] = useState('');
  const { user } = useCurrentUser();
  const { mutate: publishEvent, isPending } = useNostrPublish();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) {
      toast({
        title: 'Empty roast!',
        description: 'Come on, give Derek something to cry about! 🔥',
        variant: 'destructive',
      });
      return;
    }

    if (content.trim().length < 10) {
      toast({
        title: 'Too short!',
        description: 'That roast needs more heat! Make it at least 10 characters.',
        variant: 'destructive',
      });
      return;
    }

    // Append #RoastDerek and @derekross mention to the content
    let finalContent = content.trim();
    const derekNpub = 'npub18ams6ewn5aj2n3wt2qawzglx9mr4nzksxhvrdc4gzrecw7n5tvjqctp424';

    // Add hashtag if not already included
    if (!finalContent.toLowerCase().includes('#roastderek')) {
      finalContent = `${finalContent}\n\n#RoastDerek`;
    }

    // Add nostr mention if not already included
    if (!finalContent.includes(derekNpub) && !finalContent.toLowerCase().includes('nostr:npub18ams6ewn5aj2n3wt2qawzglx9mr4nzksxhvrdc4gzrecw7n5tvjqctp424')) {
      finalContent = `${finalContent} nostr:${derekNpub}`;
    }

    publishEvent(
      {
        kind: 1,
        content: finalContent,
        tags: [
          ['t', 'RoastDerek'],
          ['p', DEREK_PUBKEY],
        ],
      },
      {
        onSuccess: () => {
          setContent('');
          toast({
            title: '🔥 Roast delivered!',
            description: "Derek's ego has been singed. Zap others' roasts to boost them!",
          });
          // Invalidate roasts query to refresh the feed
          queryClient.invalidateQueries({ queryKey: ['roasts'] });
        },
        onError: (error) => {
          toast({
            title: 'Failed to roast',
            description: error.message,
            variant: 'destructive',
          });
        },
      }
    );
  };

  return (
    <Card className="border-2 border-purple-500/30 bg-gradient-to-br from-purple-900/20 via-card to-orange-900/10 backdrop-blur-sm overflow-hidden">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-3 text-2xl">
          <div className="p-2 rounded-full bg-gradient-to-br from-orange-500 to-purple-600">
            <Flame className="h-6 w-6 text-white animate-flame" />
          </div>
          <span className="text-gradient">Drop Your Roast</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {user ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Give Derek the birthday roast he deserves... 🎂🔥"
              className="min-h-[120px] bg-background/50 border-purple-500/30 focus:border-orange-400 transition-colors text-lg"
              disabled={isPending}
            />
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Your roast will be posted to Nostr with #{ROAST_TAG}
              </p>
              <Button
                type="submit"
                disabled={isPending || !content.trim()}
                className="bg-gradient-to-r from-purple-600 to-orange-500 hover:from-purple-500 hover:to-orange-400 text-white font-semibold px-6 py-2 rounded-full shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Roasting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Send Roast
                  </>
                )}
              </Button>
            </div>
          </form>
        ) : (
          <div className="text-center py-8 space-y-4">
            <p className="text-lg text-muted-foreground">
              Log in with your Nostr account to roast Derek! 🔥
            </p>
            <LoginArea className="justify-center" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
