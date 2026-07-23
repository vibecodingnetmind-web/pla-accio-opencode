import { useState } from "react";
import { ThumbsUp, HelpingHand, Edit3, Trash2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { store } from "@/store/actionPlanStore";
import { cn } from "@/lib/utils";

interface ActionCardProps {
  actionId: string;
  title: string;
  description: string;
  horizon: string;
  participantName: string;
  likesCount: number;
  hasLiked: boolean;
  helpCount: number;
  helpers: string[];
  isOwn: boolean;
  isOwnHelp: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onMove?: (horizon: string) => void;
  compact?: boolean;
}

const horizonColors: Record<string, string> = {
  'before-vacation': 'bg-amber-50 border-l-amber-400',
  'after-vacation': 'bg-sky-50 border-l-sky-400',
  'year-goals': 'bg-emerald-50 border-l-emerald-400',
};

const horizonBadgeColors: Record<string, string> = {
  'before-vacation': 'bg-amber-100 text-amber-800 hover:bg-amber-100',
  'after-vacation': 'bg-sky-100 text-sky-800 hover:bg-sky-100',
  'year-goals': 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100',
};

const horizonLabels: Record<string, string> = {
  'before-vacation': 'Abans de vacances',
  'after-vacation': 'Tornada de vacances',
  'year-goals': 'Metes de l\'any',
};

const ActionCard = ({
  actionId,
  title,
  description,
  horizon,
  participantName,
  likesCount,
  hasLiked,
  helpCount,
  helpers,
  isOwn,
  isOwnHelp,
  onEdit,
  onDelete,
  onMove,
  compact = false,
}: ActionCardProps) => {
  const [liked, setLiked] = useState(hasLiked);
  const [localLikes, setLocalLikes] = useState(likesCount);
  const [helping, setHelping] = useState(isOwnHelp);
  const [localHelpers, setLocalHelpers] = useState(helpers);
  const [localHelpCount, setLocalHelpCount] = useState(helpCount);
  const [showMoveMenu, setShowMoveMenu] = useState(false);

  const handleLike = async () => {
    const nowLiked = await store.toggleLike(actionId);
    setLiked(nowLiked);
    setLocalLikes(prev => nowLiked ? prev + 1 : prev - 1);
  };

  const handleHelp = async () => {
    const nowHelping = await store.toggleHelpOffer(actionId);
    setHelping(nowHelping);
    const participant = store.getCurrentParticipant();
    if (nowHelping && participant) {
      setLocalHelpers(prev => [...prev, participant.name]);
      setLocalHelpCount(prev => prev + 1);
    } else if (!nowHelping && participant) {
      setLocalHelpers(prev => prev.filter(n => n !== participant.name));
      setLocalHelpCount(prev => prev - 1);
    }
  };

  const moveOptions = [
    { value: 'before-vacation', label: 'Abans de vacances' },
    { value: 'after-vacation', label: 'Tornada de vacances' },
    { value: 'year-goals', label: 'Metes de l\'any' },
  ].filter(o => o.value !== horizon);

  return (
    <Card className={`border-l-4 ${horizonColors[horizon] || 'border-l-gray-200'} p-4 ${compact ? 'text-sm' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h4 className={`font-semibold text-foreground ${compact ? 'text-sm' : 'text-base'} truncate`}>{title}</h4>
          {description && (
            <p className={`text-muted-foreground mt-1 ${compact ? 'text-xs' : 'text-sm'} line-clamp-2`}>{description}</p>
          )}
        </div>
        {isOwn && (
          <div className="flex items-center gap-1 shrink-0">
            {onEdit && (
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onEdit}>
                <Edit3 className="h-3.5 w-3.5" />
              </Button>
            )}
            {onDelete && (
              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={onDelete}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
            {onMove && (
              <div className="relative">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setShowMoveMenu(!showMoveMenu)}>
                  <GripVertical className="h-3.5 w-3.5" />
                </Button>
                {showMoveMenu && (
                  <div className="absolute right-0 top-full mt-1 bg-popover border rounded-md shadow-lg z-10 py-1 min-w-[160px]">
                    {moveOptions.map(o => (
                      <button
                        key={o.value}
                        className="block w-full text-left px-3 py-1.5 text-sm hover:bg-muted transition-colors"
                        onClick={() => { onMove(o.value); setShowMoveMenu(false); }}
                      >
                        Moure a {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 mt-2 flex-wrap">
        <Badge variant="secondary" className={cn("text-xs font-normal", horizonBadgeColors[horizon])}>
          {horizonLabels[horizon] || horizon}
        </Badge>
        <span className="text-xs text-muted-foreground">
          Proposat per: {participantName}
        </span>
      </div>

      <div className="flex items-center gap-3 mt-3 flex-wrap">
        <Button
          variant="ghost"
          size="sm"
          className={`h-8 px-2 text-xs gap-1.5 ${liked ? 'text-primary' : 'text-muted-foreground'}`}
          onClick={handleLike}
        >
          <ThumbsUp className={`h-3.5 w-3.5 ${liked ? 'fill-primary' : ''}`} />
          {localLikes}
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className={`h-8 px-2 text-xs gap-1.5 ${helping ? 'text-emerald-600' : 'text-muted-foreground'}`}
          onClick={handleHelp}
        >
          <HelpingHand className={`h-3.5 w-3.5 ${helping ? 'fill-emerald-600' : ''}`} />
          Puc ajudar{helping ? ' ✓' : ''}
        </Button>
      </div>

      {localHelpers.length > 0 && (
        <div className="mt-2 pt-2 border-t border-border">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Persones que poden ajudar:</span>{' '}
            {localHelpers.join(', ')}
          </p>
        </div>
      )}
    </Card>
  );
};

export default ActionCard;
