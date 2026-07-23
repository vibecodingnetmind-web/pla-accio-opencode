import ActionCard from "./ActionCard";
import ActionForm from "./ActionForm";
import { store, Action } from "@/store/actionPlanStore";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface HorizonColumnProps {
  eventId: string;
  horizon: 'before-vacation' | 'after-vacation' | 'year-goals';
  title: string;
  helpText: string;
  actions: Action[];
  participantMap: Record<string, string>;
  likeMap: Record<string, number>;
  likedMap: Record<string, boolean>;
  helpCountMap: Record<string, number>;
  helperMap: Record<string, string[]>;
  ownHelpMap: Record<string, boolean>;
  currentParticipantId: string;
  onRefresh: () => void;
  accentColor: string;
}

const HorizonColumn = ({
  eventId,
  horizon,
  title,
  helpText,
  actions,
  participantMap,
  likeMap,
  likedMap,
  helpCountMap,
  helperMap,
  ownHelpMap,
  currentParticipantId,
  onRefresh,
  accentColor,
}: HorizonColumnProps) => {
  const [showForm, setShowForm] = useState(false);
  const [editingAction, setEditingAction] = useState<Action | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Action | null>(null);

  const handleAdd = async (title: string, description: string, h: string) => {
    await store.addAction(eventId, title, description, h as Action['horizon']);
    setShowForm(false);
    onRefresh();
  };

  const handleEdit = async (title: string, description: string, h: string) => {
    if (!editingAction) return;
    await store.updateAction(editingAction.id, title, description, h as Action['horizon']);
    setEditingAction(null);
    onRefresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await store.deleteAction(deleteTarget.id);
    setDeleteTarget(null);
    onRefresh();
  };

  const handleMove = async (actionId: string, newHorizon: string) => {
    await store.moveAction(actionId, newHorizon as Action['horizon']);
    onRefresh();
  };

  return (
    <div className="flex flex-col">
      <div className={`rounded-t-lg px-4 py-3 ${accentColor}`}>
        <h3 className="font-semibold text-sm text-foreground">{title}</h3>
        <p className="text-xs text-muted-foreground mt-1">{helpText}</p>
      </div>

      <div className="space-y-3 mt-3">
        {actions.length === 0 ? (
          <div className="text-center py-8 bg-muted/30 rounded-lg border border-dashed border-border">
            <p className="text-sm text-muted-foreground">Encara no hi ha accions</p>
            <p className="text-xs text-muted-foreground mt-1">Prem "Afegir acció" per començar</p>
          </div>
        ) : (
          actions.map(a => (
            <ActionCard
              key={a.id}
              actionId={a.id}
              title={a.title}
              description={a.description}
              horizon={a.horizon}
              participantName={participantMap[a.participantId] || 'Desconegut'}
              likesCount={likeMap[a.id] || 0}
              hasLiked={likedMap[a.id] || false}
              helpCount={helpCountMap[a.id] || 0}
              helpers={helperMap[a.id] || []}
              isOwn={a.participantId === currentParticipantId}
              isOwnHelp={ownHelpMap[a.id] || false}
              onEdit={a.participantId === currentParticipantId ? () => setEditingAction(a) : undefined}
              onDelete={a.participantId === currentParticipantId ? () => setDeleteTarget(a) : undefined}
              onMove={a.participantId === currentParticipantId ? (h) => handleMove(a.id, h) : undefined}
            />
          ))
        )}

        <Button
          variant="outline"
          className="w-full border-dashed gap-2 text-muted-foreground hover:text-foreground"
          onClick={() => setShowForm(true)}
        >
          <Plus className="h-4 w-4" />
          Afegir acció
        </Button>
      </div>

      <ActionForm
        open={showForm}
        onOpenChange={setShowForm}
        onSubmit={handleAdd}
        initialHorizon={horizon}
      />

      {editingAction && (
        <ActionForm
          open={!!editingAction}
          onOpenChange={() => setEditingAction(null)}
          onSubmit={handleEdit}
          initialTitle={editingAction.title}
          initialDescription={editingAction.description}
          initialHorizon={editingAction.horizon}
          isEditing
        />
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar acció</AlertDialogTitle>
            <AlertDialogDescription>
              Estàs segur que vols eliminar aquesta acció? Aquesta acció no es pot desfer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel·lar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default HorizonColumn;
