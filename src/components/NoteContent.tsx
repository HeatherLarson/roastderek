import { useMemo } from 'react';
import { type NostrEvent } from '@nostrify/nostrify';
import { Link } from 'react-router-dom';
import { nip19 } from 'nostr-tools';
import { useAuthor } from '@/hooks/useAuthor';
import { genUserName } from '@/lib/genUserName';
import { cn } from '@/lib/utils';

interface NoteContentProps {
  event: NostrEvent;
  className?: string;
}

// Common image extensions
const IMAGE_EXTENSIONS = /\.(jpg|jpeg|png|gif|webp|svg|avif|bmp|ico)(\?.*)?$/i;
// Common video extensions
const VIDEO_EXTENSIONS = /\.(mp4|webm|mov|avi|mkv|m4v|ogv)(\?.*)?$/i;
// Common audio extensions
const AUDIO_EXTENSIONS = /\.(mp3|wav|ogg|m4a|flac|aac|opus)(\?.*)?$/i;

function isImageUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    // Check extension
    if (IMAGE_EXTENSIONS.test(urlObj.pathname)) return true;
    // Check common image hosting domains
    if (urlObj.hostname.includes('nostr.build') && !VIDEO_EXTENSIONS.test(urlObj.pathname)) return true;
    if (urlObj.hostname.includes('imgur.com')) return true;
    if (urlObj.hostname.includes('i.imgur.com')) return true;
    if (urlObj.hostname.includes('image.nostr.build')) return true;
    if (urlObj.hostname.includes('blossom.primal.net')) return true;
    if (urlObj.hostname.includes('void.cat')) return true;
    return false;
  } catch {
    return IMAGE_EXTENSIONS.test(url);
  }
}

function isVideoUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    if (VIDEO_EXTENSIONS.test(urlObj.pathname)) return true;
    if (urlObj.hostname.includes('video.nostr.build')) return true;
    return false;
  } catch {
    return VIDEO_EXTENSIONS.test(url);
  }
}

function isAudioUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return AUDIO_EXTENSIONS.test(urlObj.pathname);
  } catch {
    return AUDIO_EXTENSIONS.test(url);
  }
}

/** Get pubkey from various nip19 decoded types */
function getPubkeyFromDecoded(decoded: nip19.DecodeResult): string | null {
  switch (decoded.type) {
    case 'npub':
      return decoded.data;
    case 'nprofile':
      return decoded.data.pubkey;
    default:
      return null;
  }
}

/** Parses content of text note events so that URLs and hashtags are linkified, and media is embedded. */
export function NoteContent({
  event, 
  className, 
}: NoteContentProps) {  
  // Extract media URLs from imeta tags (NIP-92)
  const imetaUrls = useMemo(() => {
    const urls: string[] = [];
    for (const tag of event.tags) {
      if (tag[0] === 'imeta') {
        // imeta tag format: ["imeta", "url <url>", "m <mime>", ...]
        for (const item of tag.slice(1)) {
          if (item.startsWith('url ')) {
            urls.push(item.slice(4));
          }
        }
      }
    }
    return urls;
  }, [event.tags]);

  // Process the content to render mentions, links, media, etc.
  const { textParts, mediaParts } = useMemo(() => {
    const text = event.content;
    
    // Regex to find URLs, Nostr references, and hashtags
    // Updated to capture nprofile and naddr as well
    const regex = /(https?:\/\/[^\s]+)|nostr:(npub1|note1|nprofile1|nevent1|naddr1)([023456789acdefghjklmnpqrstuvwxyz]+)|(#[\w]+)/g;
    
    const textParts: React.ReactNode[] = [];
    const mediaParts: React.ReactNode[] = [];
    const mediaUrls = new Set<string>(); // Track URLs we've added to avoid duplicates
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let keyCounter = 0;
    
    while ((match = regex.exec(text)) !== null) {
      const [fullMatch, url, nostrPrefix, nostrData, hashtag] = match;
      const index = match.index;
      
      // Add text before this match
      if (index > lastIndex) {
        textParts.push(text.substring(lastIndex, index));
      }
      
      if (url) {
        // Clean URL (remove trailing punctuation that might have been captured)
        const cleanUrl = url.replace(/[),.:;!?'"]+$/, '');
        
        // Check if it's media
        if (isImageUrl(cleanUrl)) {
          // Add image to media section
          if (!mediaUrls.has(cleanUrl)) {
            mediaUrls.add(cleanUrl);
            mediaParts.push(
              <img
                key={`img-${keyCounter++}`}
                src={cleanUrl}
                alt="Embedded image"
                className="rounded-xl w-full max-h-[500px] object-contain bg-black/20"
                loading="lazy"
              />
            );
          }
        } else if (isVideoUrl(cleanUrl)) {
          // Add video to media section
          if (!mediaUrls.has(cleanUrl)) {
            mediaUrls.add(cleanUrl);
            mediaParts.push(
              <video
                key={`video-${keyCounter++}`}
                src={cleanUrl}
                controls
                className="rounded-xl w-full max-h-[500px]"
                preload="metadata"
              >
                Your browser does not support video playback.
              </video>
            );
          }
        } else if (isAudioUrl(cleanUrl)) {
          // Add audio to media section
          if (!mediaUrls.has(cleanUrl)) {
            mediaUrls.add(cleanUrl);
            mediaParts.push(
              <audio
                key={`audio-${keyCounter++}`}
                src={cleanUrl}
                controls
                className="w-full"
                preload="metadata"
              >
                Your browser does not support audio playback.
              </audio>
            );
          }
        } else {
          // Regular link - add to text
          textParts.push(
            <a 
              key={`url-${keyCounter++}`}
              href={cleanUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 hover:underline break-all"
            >
              {cleanUrl.length > 50 ? cleanUrl.substring(0, 50) + '...' : cleanUrl}
            </a>
          );
        }
      } else if (nostrPrefix && nostrData) {
        // Handle Nostr references
        try {
          const nostrId = `${nostrPrefix}${nostrData}`;
          const decoded = nip19.decode(nostrId);
          
          // Check if it's a profile reference (npub or nprofile)
          const pubkey = getPubkeyFromDecoded(decoded);
          if (pubkey) {
            textParts.push(
              <NostrMention key={`mention-${keyCounter++}`} pubkey={pubkey} />
            );
          } else {
            // For other types (note, nevent, naddr), show as a link
            textParts.push(
              <Link 
                key={`nostr-${keyCounter++}`}
                to={`/${nostrId}`}
                className="text-purple-400 hover:text-purple-300 hover:underline"
              >
                {fullMatch.length > 30 ? fullMatch.substring(0, 30) + '...' : fullMatch}
              </Link>
            );
          }
        } catch {
          // If decoding fails, just render as truncated text
          textParts.push(
            <span key={`nostr-fail-${keyCounter++}`} className="text-muted-foreground">
              {fullMatch.length > 30 ? fullMatch.substring(0, 30) + '...' : fullMatch}
            </span>
          );
        }
      } else if (hashtag) {
        // Handle hashtags - style them but don't link (we don't have a hashtag page)
        textParts.push(
          <span 
            key={`hashtag-${keyCounter++}`}
            className="text-purple-400 font-medium"
          >
            {hashtag}
          </span>
        );
      }
      
      lastIndex = index + fullMatch.length;
    }
    
    // Add any remaining text
    if (lastIndex < text.length) {
      textParts.push(text.substring(lastIndex));
    }
    
    // If no special content was found, just use the plain text
    if (textParts.length === 0) {
      textParts.push(text);
    }

    // Add imeta media that wasn't already found in content
    for (const imetaUrl of imetaUrls) {
      if (!mediaUrls.has(imetaUrl)) {
        mediaUrls.add(imetaUrl);
        if (isImageUrl(imetaUrl)) {
          mediaParts.push(
            <img
              key={`imeta-img-${keyCounter++}`}
              src={imetaUrl}
              alt="Embedded image"
              className="rounded-xl w-full max-h-[500px] object-contain bg-black/20"
              loading="lazy"
            />
          );
        } else if (isVideoUrl(imetaUrl)) {
          mediaParts.push(
            <video
              key={`imeta-video-${keyCounter++}`}
              src={imetaUrl}
              controls
              className="rounded-xl w-full max-h-[500px]"
              preload="metadata"
            >
              Your browser does not support video playback.
            </video>
          );
        }
      }
    }
    
    return { textParts, mediaParts };
  }, [event, imetaUrls]);

  return (
    <div className={cn("space-y-3", className)}>
      {/* Text content */}
      <div className="whitespace-pre-wrap break-words">
        {textParts.length > 0 ? textParts : event.content}
      </div>
      
      {/* Media content */}
      {mediaParts.length > 0 && (
        <div className="flex flex-col gap-3 mt-3">
          {mediaParts}
        </div>
      )}
    </div>
  );
}

// Helper component to display user mentions
function NostrMention({ pubkey }: { pubkey: string }) {
  const author = useAuthor(pubkey);
  const npub = nip19.npubEncode(pubkey);
  const hasRealName = !!author.data?.metadata?.name;
  const displayName = author.data?.metadata?.name ?? genUserName(pubkey);

  return (
    <Link 
      to={`/${npub}`}
      className={cn(
        "font-medium hover:underline",
        hasRealName 
          ? "text-orange-400 hover:text-orange-300" 
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      @{displayName}
    </Link>
  );
}
