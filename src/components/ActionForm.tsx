import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

interface ActionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (title: string, description: string, horizon: string) => void;
  initialTitle?: string;
  initialDescription?: string;
  initialHorizon?: string;
  isEditing?: boolean;
}

const ActionForm = ({
  open,
  onOpenChange,
  onSubmit,
  initialTitle = '',
  initialDescription = '',
  initialHorizon = 'before-vacation',
  isEditing = false,
}: ActionFormProps) => {
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [horizon, setHorizon] = useState(initialHorizon);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('El títol és obligatori');
      return;
    }
    setError('');
    onSubmit(title.trim(), description.trim(), horizon);
    setTitle('');
    setDescription('');
    setHorizon('before-vacation');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar acció' : 'Nova acció'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Modifica els detalls de l\'acció' : 'Afegeix una nova acció al teu pla'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="text-sm font-medium mb-1 block">
              Títol <span className="text-destructive">*</span>
            </label>
            <Input
              id="title"
              value={title}
              onChange={e => { setTitle(e.target.value); setError(''); }}
              placeholder="Què vols fer?"
              autoFocus
            />
            {error && <p className="text-xs text-destructive mt-1">{error}</p>}
          </div>
          <div>
            <label htmlFor="desc" className="text-sm font-medium mb-1 block">
              Descripció breu
            </label>
            <Textarea
              id="desc"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Descriu breument l'acció..."
              rows={3}
            />
          </div>
          <div>
            <label htmlFor="horizon" className="text-sm font-medium mb-1 block">
              Horitzó temporal
            </label>
            <Select value={horizon} onValueChange={setHorizon}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="before-vacation">Abans de vacances</SelectItem>
                <SelectItem value="after-vacation">A la tornada de vacances</SelectItem>
                <SelectItem value="year-goals">Metes per a aquest any</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel·lar
            </Button>
            <Button type="submit">
              {isEditing ? 'Desar canvis' : 'Afegir acció'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ActionForm;
