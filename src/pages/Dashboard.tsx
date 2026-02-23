import { useState, useEffect, useMemo } from 'react';
import type { Zutat, Analyse } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { toast, Toaster } from 'sonner';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  XCircle,
  Beaker,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  ShieldQuestion,
  FlaskConical,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';

// Constants
const KATEGORIE_OPTIONS = {
  konservierungsstoff: 'Konservierungsstoff',
  farbstoff: 'Farbstoff',
  suesungsmittel: 'Süßungsmittel',
  geschmacksverstaerker: 'Geschmacksverstärker',
  antioxidationsmittel: 'Antioxidationsmittel',
  emulgator: 'Emulgator',
  stabilisator: 'Stabilisator',
  verdickungsmittel: 'Verdickungsmittel',
  saeuerungsmittel: 'Säuerungsmittel',
  natuerlich: 'Natürlicher Inhaltsstoff',
  sonstiges: 'Sonstiges',
};

const GESUNDHEITSBEWERTUNG_OPTIONS = {
  unbedenklich: 'Unbedenklich',
  akzeptabel: 'Akzeptabel',
  bedenklich: 'Bedenklich',
  zu_vermeiden: 'Zu vermeiden',
};

const REGULIERUNGSSTATUS_OPTIONS = {
  eu_zugelassen: 'EU-weit zugelassen',
  national_zugelassen: 'National zugelassen',
  eingeschraenkt: 'Eingeschränkt zugelassen',
  nicht_zugelassen: 'Nicht zugelassen',
  unbekannt: 'Unbekannt',
};

const GESAMTBEWERTUNG_OPTIONS = {
  empfehlenswert: 'Empfehlenswert',
  akzeptabel: 'Akzeptabel',
  bedingt_empfehlenswert: 'Bedingt empfehlenswert',
  nicht_empfehlenswert: 'Nicht empfehlenswert',
};

const ALLERGENE_OPTIONS = {
  gluten: 'Gluten',
  krebstiere: 'Krebstiere',
  eier: 'Eier',
  fisch: 'Fisch',
  erdnuesse: 'Erdnüsse',
  soja: 'Soja',
  milch: 'Milch/Laktose',
  schalenfruechte: 'Schalenfrüchte',
  sellerie: 'Sellerie',
  senf: 'Senf',
  sesam: 'Sesam',
  lupinen: 'Lupinen',
  weichtiere: 'Weichtiere',
  sulfite: 'Schwefeldioxid/Sulfite',
};

// Color mappings
const HEALTH_COLORS = {
  unbedenklich: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', fill: 'hsl(142, 70%, 40%)' },
  akzeptabel: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', fill: 'hsl(45, 80%, 50%)' },
  bedenklich: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', fill: 'hsl(25, 90%, 55%)' },
  zu_vermeiden: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', fill: 'hsl(0, 72%, 51%)' },
};

const RATING_COLORS = {
  empfehlenswert: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', fill: 'hsl(142, 70%, 40%)' },
  akzeptabel: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', fill: 'hsl(45, 80%, 50%)' },
  bedingt_empfehlenswert: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', fill: 'hsl(25, 90%, 55%)' },
  nicht_empfehlenswert: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', fill: 'hsl(0, 72%, 51%)' },
};

// Helper functions
function getHealthBadge(rating: string | undefined) {
  if (!rating) return null;
  const colors = HEALTH_COLORS[rating as keyof typeof HEALTH_COLORS] || { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' };
  const label = GESUNDHEITSBEWERTUNG_OPTIONS[rating as keyof typeof GESUNDHEITSBEWERTUNG_OPTIONS] || rating;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} ${colors.border}`}>
      {label}
    </Badge>
  );
}

function getRatingBadge(rating: string | undefined) {
  if (!rating) return null;
  const colors = RATING_COLORS[rating as keyof typeof RATING_COLORS] || { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' };
  const label = GESAMTBEWERTUNG_OPTIONS[rating as keyof typeof GESAMTBEWERTUNG_OPTIONS] || rating;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} ${colors.border}`}>
      {label}
    </Badge>
  );
}

function getHealthIcon(rating: string | undefined) {
  switch (rating) {
    case 'unbedenklich':
      return <CheckCircle className="h-5 w-5 text-emerald-600" />;
    case 'akzeptabel':
      return <AlertCircle className="h-5 w-5 text-amber-600" />;
    case 'bedenklich':
      return <AlertTriangle className="h-5 w-5 text-orange-600" />;
    case 'zu_vermeiden':
      return <XCircle className="h-5 w-5 text-red-600" />;
    default:
      return <ShieldQuestion className="h-5 w-5 text-gray-400" />;
  }
}

// Components
function LoadingState() {
  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex justify-between items-center">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <div className="grid md:grid-cols-5 gap-6">
        <Skeleton className="md:col-span-3 h-80" />
        <Skeleton className="md:col-span-2 h-80" />
      </div>
    </div>
  );
}

function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <FlaskConical className="h-12 w-12 text-muted-foreground mb-4" />
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="text-muted-foreground mt-1 mb-4">{description}</p>
      {action}
    </div>
  );
}

// Zutat Dialog Component
interface ZutatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  zutat?: Zutat | null;
  onSuccess: () => void;
}

function ZutatDialog({ open, onOpenChange, zutat, onSuccess }: ZutatDialogProps) {
  const isEditing = !!zutat;
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    kategorie: '',
    gesundheitsbewertung: '',
    allergene: [] as string[],
    beschreibung: '',
    regulierungsstatus: 'unbekannt',
    zusaetzliche_hinweise: '',
  });

  useEffect(() => {
    if (open) {
      if (zutat) {
        const allergeneArray = zutat.fields.allergene
          ? zutat.fields.allergene.split(',').map(a => a.trim()).filter(Boolean)
          : [];
        setFormData({
          name: zutat.fields.name || '',
          kategorie: zutat.fields.kategorie || '',
          gesundheitsbewertung: zutat.fields.gesundheitsbewertung || '',
          allergene: allergeneArray,
          beschreibung: zutat.fields.beschreibung || '',
          regulierungsstatus: zutat.fields.regulierungsstatus || 'unbekannt',
          zusaetzliche_hinweise: zutat.fields.zusaetzliche_hinweise || '',
        });
      } else {
        setFormData({
          name: '',
          kategorie: '',
          gesundheitsbewertung: '',
          allergene: [],
          beschreibung: '',
          regulierungsstatus: 'unbekannt',
          zusaetzliche_hinweise: '',
        });
      }
    }
  }, [open, zutat]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Bitte gib einen Zutatennamen ein');
      return;
    }
    setSubmitting(true);

    try {
      const apiData: Partial<Zutat['fields']> = {
        name: formData.name,
        kategorie: (formData.kategorie || undefined) as Zutat['fields']['kategorie'],
        gesundheitsbewertung: formData.gesundheitsbewertung || undefined,
        allergene: formData.allergene.length > 0 ? formData.allergene.join(',') : undefined,
        beschreibung: formData.beschreibung || undefined,
        regulierungsstatus: (formData.regulierungsstatus || undefined) as Zutat['fields']['regulierungsstatus'],
        zusaetzliche_hinweise: formData.zusaetzliche_hinweise || undefined,
      };

      if (isEditing) {
        await LivingAppsService.updateZutatEntry(zutat!.record_id, apiData);
        toast.success('Zutat wurde aktualisiert');
      } else {
        await LivingAppsService.createZutatEntry(apiData as Zutat['fields']);
        toast.success('Zutat wurde erstellt');
      }
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      toast.error(`Fehler beim ${isEditing ? 'Speichern' : 'Erstellen'}: ${err instanceof Error ? err.message : 'Unbekannter Fehler'}`);
    } finally {
      setSubmitting(false);
    }
  }

  function toggleAllergen(allergen: string) {
    setFormData(prev => ({
      ...prev,
      allergene: prev.allergene.includes(allergen)
        ? prev.allergene.filter(a => a !== allergen)
        : [...prev.allergene, allergen],
    }));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Zutat bearbeiten' : 'Neue Zutat'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Zutatenname *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="z.B. Natriumglutamat"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Kategorie</Label>
              <Select
                value={formData.kategorie || 'none'}
                onValueChange={(v) => setFormData(prev => ({ ...prev, kategorie: v === 'none' ? '' : v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Auswählen..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Keine Auswahl</SelectItem>
                  {Object.entries(KATEGORIE_OPTIONS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Gesundheitsbewertung</Label>
              <Select
                value={formData.gesundheitsbewertung || 'none'}
                onValueChange={(v) => setFormData(prev => ({ ...prev, gesundheitsbewertung: v === 'none' ? '' : v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Auswählen..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Keine Auswahl</SelectItem>
                  {Object.entries(GESUNDHEITSBEWERTUNG_OPTIONS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Regulierungsstatus</Label>
            <Select
              value={formData.regulierungsstatus}
              onValueChange={(v) => setFormData(prev => ({ ...prev, regulierungsstatus: v }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(REGULIERUNGSSTATUS_OPTIONS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Allergene</Label>
            <div className="grid grid-cols-2 gap-2 p-3 border rounded-md bg-muted/30">
              {Object.entries(ALLERGENE_OPTIONS).map(([key, label]) => (
                <div key={key} className="flex items-center space-x-2">
                  <Checkbox
                    id={`allergen-${key}`}
                    checked={formData.allergene.includes(key)}
                    onCheckedChange={() => toggleAllergen(key)}
                  />
                  <label htmlFor={`allergen-${key}`} className="text-sm cursor-pointer">
                    {label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="beschreibung">Beschreibung</Label>
            <Textarea
              id="beschreibung"
              value={formData.beschreibung}
              onChange={(e) => setFormData(prev => ({ ...prev, beschreibung: e.target.value }))}
              placeholder="Informationen zur Zutat..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hinweise">Zusätzliche Hinweise</Label>
            <Textarea
              id="hinweise"
              value={formData.zusaetzliche_hinweise}
              onChange={(e) => setFormData(prev => ({ ...prev, zusaetzliche_hinweise: e.target.value }))}
              placeholder="Weitere Hinweise..."
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Abbrechen
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Speichert...' : (isEditing ? 'Speichern' : 'Erstellen')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Analyse Dialog Component
interface AnalyseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  analyse?: Analyse | null;
  zutaten: Zutat[];
  onSuccess: () => void;
}

function AnalyseDialog({ open, onOpenChange, analyse, zutaten, onSuccess }: AnalyseDialogProps) {
  const isEditing = !!analyse;
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    produktname: '',
    analysedatum: format(new Date(), 'yyyy-MM-dd'),
    erkannte_zutaten: [] as string[],
    gesamtbewertung: '',
    zusammenfassung: '',
    empfehlungen: '',
  });

  useEffect(() => {
    if (open) {
      if (analyse) {
        // Parse erkannte_zutaten - it's stored as comma-separated URLs
        let zutatIds: string[] = [];
        if (analyse.fields.erkannte_zutaten) {
          const urls = analyse.fields.erkannte_zutaten.split(',').map(u => u.trim());
          zutatIds = urls.map(url => extractRecordId(url)).filter((id): id is string => id !== null);
        }
        setFormData({
          produktname: analyse.fields.produktname || '',
          analysedatum: analyse.fields.analysedatum?.split('T')[0] || format(new Date(), 'yyyy-MM-dd'),
          erkannte_zutaten: zutatIds,
          gesamtbewertung: analyse.fields.gesamtbewertung || '',
          zusammenfassung: analyse.fields.zusammenfassung || '',
          empfehlungen: analyse.fields.empfehlungen || '',
        });
      } else {
        setFormData({
          produktname: '',
          analysedatum: format(new Date(), 'yyyy-MM-dd'),
          erkannte_zutaten: [],
          gesamtbewertung: '',
          zusammenfassung: '',
          empfehlungen: '',
        });
      }
    }
  }, [open, analyse]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.produktname.trim()) {
      toast.error('Bitte gib einen Produktnamen ein');
      return;
    }
    setSubmitting(true);

    try {
      // Convert selected zutat IDs to URLs
      const zutatUrls = formData.erkannte_zutaten.map(id =>
        createRecordUrl(APP_IDS.ZUTAT, id)
      ).join(',');

      const apiData = {
        produktname: formData.produktname,
        analysedatum: formData.analysedatum,
        erkannte_zutaten: zutatUrls || undefined,
        gesamtbewertung: formData.gesamtbewertung || undefined,
        zusammenfassung: formData.zusammenfassung || undefined,
        empfehlungen: formData.empfehlungen || undefined,
      };

      if (isEditing) {
        await LivingAppsService.updateAnalyseEntry(analyse!.record_id, apiData);
        toast.success('Analyse wurde aktualisiert');
      } else {
        await LivingAppsService.createAnalyseEntry(apiData);
        toast.success('Analyse wurde erstellt');
      }
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      toast.error(`Fehler beim ${isEditing ? 'Speichern' : 'Erstellen'}: ${err instanceof Error ? err.message : 'Unbekannter Fehler'}`);
    } finally {
      setSubmitting(false);
    }
  }

  function toggleZutat(zutatId: string) {
    setFormData(prev => ({
      ...prev,
      erkannte_zutaten: prev.erkannte_zutaten.includes(zutatId)
        ? prev.erkannte_zutaten.filter(id => id !== zutatId)
        : [...prev.erkannte_zutaten, zutatId],
    }));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Analyse bearbeiten' : 'Neue Analyse'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="produktname">Produktname *</Label>
              <Input
                id="produktname"
                value={formData.produktname}
                onChange={(e) => setFormData(prev => ({ ...prev, produktname: e.target.value }))}
                placeholder="z.B. Bio Müsli"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="analysedatum">Analysedatum</Label>
              <Input
                id="analysedatum"
                type="date"
                value={formData.analysedatum}
                onChange={(e) => setFormData(prev => ({ ...prev, analysedatum: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Gesamtbewertung</Label>
            <Select
              value={formData.gesamtbewertung || 'none'}
              onValueChange={(v) => setFormData(prev => ({ ...prev, gesamtbewertung: v === 'none' ? '' : v }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Bewertung auswählen..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Keine Bewertung</SelectItem>
                {Object.entries(GESAMTBEWERTUNG_OPTIONS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Erkannte Zutaten</Label>
            <ScrollArea className="h-48 border rounded-md p-3 bg-muted/30">
              {zutaten.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Noch keine Zutaten vorhanden. Füge zuerst Zutaten hinzu.
                </p>
              ) : (
                <div className="space-y-2">
                  {zutaten.map(zutat => (
                    <div key={zutat.record_id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`zutat-${zutat.record_id}`}
                        checked={formData.erkannte_zutaten.includes(zutat.record_id)}
                        onCheckedChange={() => toggleZutat(zutat.record_id)}
                      />
                      <label
                        htmlFor={`zutat-${zutat.record_id}`}
                        className="text-sm cursor-pointer flex items-center gap-2"
                      >
                        <span>{zutat.fields.name}</span>
                        {zutat.fields.gesundheitsbewertung && getHealthBadge(zutat.fields.gesundheitsbewertung)}
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>

          <div className="space-y-2">
            <Label htmlFor="zusammenfassung">Zusammenfassung</Label>
            <Textarea
              id="zusammenfassung"
              value={formData.zusammenfassung}
              onChange={(e) => setFormData(prev => ({ ...prev, zusammenfassung: e.target.value }))}
              placeholder="Zusammenfassung der Analyse..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="empfehlungen">Empfehlungen</Label>
            <Textarea
              id="empfehlungen"
              value={formData.empfehlungen}
              onChange={(e) => setFormData(prev => ({ ...prev, empfehlungen: e.target.value }))}
              placeholder="Empfehlungen basierend auf der Analyse..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Abbrechen
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Speichert...' : (isEditing ? 'Speichern' : 'Erstellen')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Delete Confirmation Dialog
interface DeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
}

function DeleteDialog({ open, onOpenChange, title, description, onConfirm }: DeleteDialogProps) {
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (err) {
      toast.error('Fehler beim Löschen');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Abbrechen</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={deleting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {deleting ? 'Löscht...' : 'Löschen'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// Zutat Detail Dialog
interface ZutatDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  zutat: Zutat | null;
  onEdit: () => void;
  onDelete: () => void;
}

function ZutatDetailDialog({ open, onOpenChange, zutat, onEdit, onDelete }: ZutatDetailDialogProps) {
  if (!zutat) return null;

  const allergeneArray = zutat.fields.allergene
    ? zutat.fields.allergene.split(',').map(a => a.trim()).filter(Boolean)
    : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              {getHealthIcon(zutat.fields.gesundheitsbewertung)}
              {zutat.fields.name}
            </DialogTitle>
          </div>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {zutat.fields.kategorie && (
              <Badge variant="secondary">
                {KATEGORIE_OPTIONS[zutat.fields.kategorie as keyof typeof KATEGORIE_OPTIONS] || zutat.fields.kategorie}
              </Badge>
            )}
            {getHealthBadge(zutat.fields.gesundheitsbewertung)}
            {zutat.fields.regulierungsstatus && (
              <Badge variant="outline">
                {REGULIERUNGSSTATUS_OPTIONS[zutat.fields.regulierungsstatus as keyof typeof REGULIERUNGSSTATUS_OPTIONS] || zutat.fields.regulierungsstatus}
              </Badge>
            )}
          </div>

          {allergeneArray.length > 0 && (
            <div>
              <Label className="text-muted-foreground text-xs uppercase tracking-wide">Allergene</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {allergeneArray.map(a => (
                  <Badge key={a} variant="destructive" className="text-xs">
                    {ALLERGENE_OPTIONS[a as keyof typeof ALLERGENE_OPTIONS] || a}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {zutat.fields.beschreibung && (
            <div>
              <Label className="text-muted-foreground text-xs uppercase tracking-wide">Beschreibung</Label>
              <p className="text-sm mt-1">{zutat.fields.beschreibung}</p>
            </div>
          )}

          {zutat.fields.zusaetzliche_hinweise && (
            <div>
              <Label className="text-muted-foreground text-xs uppercase tracking-wide">Hinweise</Label>
              <p className="text-sm mt-1">{zutat.fields.zusaetzliche_hinweise}</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onDelete} className="text-destructive">
            <Trash2 className="h-4 w-4 mr-1" /> Löschen
          </Button>
          <Button size="sm" onClick={onEdit}>
            <Pencil className="h-4 w-4 mr-1" /> Bearbeiten
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Analyse Detail Dialog
interface AnalyseDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  analyse: Analyse | null;
  zutaten: Zutat[];
  onEdit: () => void;
  onDelete: () => void;
}

function AnalyseDetailDialog({ open, onOpenChange, analyse, zutaten, onEdit, onDelete }: AnalyseDetailDialogProps) {
  if (!analyse) return null;

  // Parse erkannte_zutaten to get linked zutaten
  const linkedZutatIds: string[] = analyse.fields.erkannte_zutaten
    ? analyse.fields.erkannte_zutaten.split(',').map(url => extractRecordId(url.trim())).filter((id): id is string => id !== null)
    : [];

  const linkedZutaten = zutaten.filter(z => linkedZutatIds.includes(z.record_id));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{analyse.fields.produktname}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            {getRatingBadge(analyse.fields.gesamtbewertung)}
            {analyse.fields.analysedatum && (
              <span className="text-sm text-muted-foreground">
                Analysiert am {format(parseISO(analyse.fields.analysedatum), 'dd.MM.yyyy', { locale: de })}
              </span>
            )}
          </div>

          {linkedZutaten.length > 0 && (
            <div>
              <Label className="text-muted-foreground text-xs uppercase tracking-wide">Erkannte Zutaten ({linkedZutaten.length})</Label>
              <div className="mt-2 space-y-2">
                {linkedZutaten.map(zutat => (
                  <div key={zutat.record_id} className="flex items-center gap-2 p-2 rounded-md bg-muted/50">
                    {getHealthIcon(zutat.fields.gesundheitsbewertung)}
                    <span className="text-sm font-medium">{zutat.fields.name}</span>
                    {getHealthBadge(zutat.fields.gesundheitsbewertung)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {analyse.fields.zusammenfassung && (
            <div>
              <Label className="text-muted-foreground text-xs uppercase tracking-wide">Zusammenfassung</Label>
              <p className="text-sm mt-1">{analyse.fields.zusammenfassung}</p>
            </div>
          )}

          {analyse.fields.empfehlungen && (
            <div>
              <Label className="text-muted-foreground text-xs uppercase tracking-wide">Empfehlungen</Label>
              <p className="text-sm mt-1">{analyse.fields.empfehlungen}</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onDelete} className="text-destructive">
            <Trash2 className="h-4 w-4 mr-1" /> Löschen
          </Button>
          <Button size="sm" onClick={onEdit}>
            <Pencil className="h-4 w-4 mr-1" /> Bearbeiten
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Main Dashboard Component
export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [zutaten, setZutaten] = useState<Zutat[]>([]);
  const [analysen, setAnalysen] = useState<Analyse[]>([]);
  const [activeTab, setActiveTab] = useState('analysen');
  const [searchQuery, setSearchQuery] = useState('');

  // Dialog states
  const [showZutatDialog, setShowZutatDialog] = useState(false);
  const [showAnalyseDialog, setShowAnalyseDialog] = useState(false);
  const [editZutat, setEditZutat] = useState<Zutat | null>(null);
  const [editAnalyse, setEditAnalyse] = useState<Analyse | null>(null);
  const [viewZutat, setViewZutat] = useState<Zutat | null>(null);
  const [viewAnalyse, setViewAnalyse] = useState<Analyse | null>(null);
  const [deleteZutat, setDeleteZutat] = useState<Zutat | null>(null);
  const [deleteAnalyse, setDeleteAnalyse] = useState<Analyse | null>(null);

  async function fetchData() {
    try {
      setLoading(true);
      const [zutatData, analyseData] = await Promise.all([
        LivingAppsService.getZutat(),
        LivingAppsService.getAnalyse(),
      ]);
      setZutaten(zutatData);
      setAnalysen(analyseData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unbekannter Fehler'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  // Computed values
  const healthStats = useMemo(() => {
    const stats = {
      unbedenklich: 0,
      akzeptabel: 0,
      bedenklich: 0,
      zu_vermeiden: 0,
    };
    zutaten.forEach(z => {
      const rating = z.fields.gesundheitsbewertung as keyof typeof stats;
      if (rating && stats[rating] !== undefined) {
        stats[rating]++;
      }
    });
    return stats;
  }, [zutaten]);

  const ratingStats = useMemo(() => {
    const stats = {
      empfehlenswert: 0,
      akzeptabel: 0,
      bedingt_empfehlenswert: 0,
      nicht_empfehlenswert: 0,
    };
    analysen.forEach(a => {
      const rating = a.fields.gesamtbewertung as keyof typeof stats;
      if (rating && stats[rating] !== undefined) {
        stats[rating]++;
      }
    });
    return stats;
  }, [analysen]);

  const empfehlenswertPercent = useMemo(() => {
    const total = analysen.length;
    if (total === 0) return 0;
    return Math.round((ratingStats.empfehlenswert / total) * 100);
  }, [analysen.length, ratingStats.empfehlenswert]);

  const chartData = useMemo(() => {
    return [
      { name: 'Empfehlenswert', value: ratingStats.empfehlenswert, fill: RATING_COLORS.empfehlenswert.fill },
      { name: 'Akzeptabel', value: ratingStats.akzeptabel, fill: RATING_COLORS.akzeptabel.fill },
      { name: 'Bedingt empfehlenswert', value: ratingStats.bedingt_empfehlenswert, fill: RATING_COLORS.bedingt_empfehlenswert.fill },
      { name: 'Nicht empfehlenswert', value: ratingStats.nicht_empfehlenswert, fill: RATING_COLORS.nicht_empfehlenswert.fill },
    ].filter(d => d.value > 0);
  }, [ratingStats]);

  const problematicZutaten = useMemo(() => {
    return zutaten
      .filter(z => z.fields.gesundheitsbewertung === 'bedenklich' || z.fields.gesundheitsbewertung === 'zu_vermeiden')
      .slice(0, 5);
  }, [zutaten]);

  const filteredZutaten = useMemo(() => {
    if (!searchQuery) return zutaten;
    const query = searchQuery.toLowerCase();
    return zutaten.filter(z =>
      z.fields.name?.toLowerCase().includes(query) ||
      z.fields.kategorie?.toLowerCase().includes(query)
    );
  }, [zutaten, searchQuery]);

  const filteredAnalysen = useMemo(() => {
    if (!searchQuery) return analysen;
    const query = searchQuery.toLowerCase();
    return analysen.filter(a =>
      a.fields.produktname?.toLowerCase().includes(query)
    );
  }, [analysen, searchQuery]);

  const sortedAnalysen = useMemo(() => {
    return [...filteredAnalysen].sort((a, b) => {
      const dateA = a.fields.analysedatum || a.createdat;
      const dateB = b.fields.analysedatum || b.createdat;
      return dateB.localeCompare(dateA);
    });
  }, [filteredAnalysen]);

  // Handlers
  async function handleDeleteZutat() {
    if (!deleteZutat) return;
    await LivingAppsService.deleteZutatEntry(deleteZutat.record_id);
    toast.success(`"${deleteZutat.fields.name}" wurde gelöscht`);
    setDeleteZutat(null);
    fetchData();
  }

  async function handleDeleteAnalyse() {
    if (!deleteAnalyse) return;
    await LivingAppsService.deleteAnalyseEntry(deleteAnalyse.record_id);
    toast.success(`Analyse für "${deleteAnalyse.fields.produktname}" wurde gelöscht`);
    setDeleteAnalyse(null);
    fetchData();
  }

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="text-center">
              <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h2 className="text-lg font-semibold mb-2">Fehler beim Laden</h2>
              <p className="text-muted-foreground mb-4">{error.message}</p>
              <Button onClick={fetchData}>Erneut versuchen</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-right" richColors />

      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Beaker className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold">Zutaten-Analyse</h1>
          </div>
          <Button onClick={() => setShowAnalyseDialog(true)} className="shadow-sm">
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Neue Analyse</span>
            <span className="sm:hidden">Neu</span>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Hero Section - Mobile: Percentage, Desktop: Donut Chart */}
        <div className="grid lg:grid-cols-5 gap-6 mb-6">
          {/* Hero Chart */}
          <Card className="lg:col-span-3">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium text-muted-foreground">
                Produktbewertungen im Überblick
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analysen.length === 0 ? (
                <EmptyState
                  title="Noch keine Analysen"
                  description="Erstelle deine erste Produktanalyse"
                  action={
                    <Button onClick={() => setShowAnalyseDialog(true)} size="sm">
                      <Plus className="h-4 w-4 mr-1" /> Erste Analyse
                    </Button>
                  }
                />
              ) : (
                <div className="flex flex-col md:flex-row items-center gap-6">
                  {/* Mobile: Large Percentage */}
                  <div className="md:hidden text-center">
                    <div className="text-6xl font-bold text-primary">{empfehlenswertPercent}%</div>
                    <p className="text-muted-foreground mt-1">der Produkte empfehlenswert</p>
                    <div className="w-48 h-2 bg-muted rounded-full mt-3 mx-auto overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${empfehlenswertPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Desktop: Donut Chart */}
                  <div className="hidden md:block h-64 w-64 relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="text-center">
                        <div className="text-3xl font-bold">{analysen.length}</div>
                        <div className="text-xs text-muted-foreground">Analysen</div>
                      </div>
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="flex-1 grid grid-cols-2 gap-3">
                    {Object.entries(GESAMTBEWERTUNG_OPTIONS).map(([key, label]) => {
                      const count = ratingStats[key as keyof typeof ratingStats];
                      const colors = RATING_COLORS[key as keyof typeof RATING_COLORS];
                      return (
                        <div key={key} className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: colors.fill }}
                          />
                          <span className="text-sm">{label}</span>
                          <span className="text-sm font-semibold ml-auto">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium text-muted-foreground flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  Gesundheitsbewertung der Zutaten
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-100">
                    <CheckCircle className="h-5 w-5 text-emerald-600" />
                    <div>
                      <div className="text-2xl font-bold text-emerald-700">{healthStats.unbedenklich}</div>
                      <div className="text-xs text-emerald-600">Unbedenklich</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 border border-amber-100">
                    <AlertCircle className="h-5 w-5 text-amber-600" />
                    <div>
                      <div className="text-2xl font-bold text-amber-700">{healthStats.akzeptabel}</div>
                      <div className="text-xs text-amber-600">Akzeptabel</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-orange-50 border border-orange-100">
                    <AlertTriangle className="h-5 w-5 text-orange-600" />
                    <div>
                      <div className="text-2xl font-bold text-orange-700">{healthStats.bedenklich}</div>
                      <div className="text-xs text-orange-600">Bedenklich</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-100">
                    <XCircle className="h-5 w-5 text-red-600" />
                    <div>
                      <div className="text-2xl font-bold text-red-700">{healthStats.zu_vermeiden}</div>
                      <div className="text-xs text-red-600">Zu vermeiden</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Problematic Ingredients */}
            {problematicZutaten.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-medium text-muted-foreground flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-orange-500" />
                    Bedenkliche Zutaten
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {problematicZutaten.map(zutat => (
                      <div
                        key={zutat.record_id}
                        className="flex items-center justify-between p-2 rounded-lg hover:bg-muted cursor-pointer transition-colors"
                        onClick={() => setViewZutat(zutat)}
                      >
                        <div className="flex items-center gap-2">
                          {getHealthIcon(zutat.fields.gesundheitsbewertung)}
                          <span className="text-sm font-medium">{zutat.fields.name}</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Tabs: Analysen & Zutaten */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <TabsList>
              <TabsTrigger value="analysen">Analysen ({analysen.length})</TabsTrigger>
              <TabsTrigger value="zutaten">Zutaten ({zutaten.length})</TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Suchen..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              {activeTab === 'zutaten' && (
                <Button variant="outline" onClick={() => setShowZutatDialog(true)}>
                  <Plus className="h-4 w-4 mr-1" /> Zutat
                </Button>
              )}
            </div>
          </div>

          {/* Analysen Tab */}
          <TabsContent value="analysen">
            {sortedAnalysen.length === 0 ? (
              <Card>
                <CardContent className="py-12">
                  <EmptyState
                    title={searchQuery ? 'Keine Ergebnisse' : 'Noch keine Analysen'}
                    description={searchQuery ? 'Versuche einen anderen Suchbegriff' : 'Erstelle deine erste Produktanalyse'}
                    action={
                      !searchQuery && (
                        <Button onClick={() => setShowAnalyseDialog(true)}>
                          <Plus className="h-4 w-4 mr-1" /> Neue Analyse
                        </Button>
                      )
                    }
                  />
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Desktop Table */}
                <Card className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Produktname</TableHead>
                        <TableHead>Datum</TableHead>
                        <TableHead>Bewertung</TableHead>
                        <TableHead className="w-[100px]">Aktionen</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sortedAnalysen.map(analyse => (
                        <TableRow
                          key={analyse.record_id}
                          className="cursor-pointer"
                          onClick={() => setViewAnalyse(analyse)}
                        >
                          <TableCell className="font-medium">{analyse.fields.produktname}</TableCell>
                          <TableCell>
                            {analyse.fields.analysedatum
                              ? format(parseISO(analyse.fields.analysedatum), 'dd.MM.yyyy', { locale: de })
                              : '-'}
                          </TableCell>
                          <TableCell>{getRatingBadge(analyse.fields.gesamtbewertung)}</TableCell>
                          <TableCell>
                            <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setEditAnalyse(analyse);
                                  setShowAnalyseDialog(true);
                                }}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteAnalyse(analyse)}
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>

                {/* Mobile Cards */}
                <div className="md:hidden space-y-3">
                  {sortedAnalysen.map(analyse => (
                    <Card
                      key={analyse.record_id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setViewAnalyse(analyse)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="font-medium">{analyse.fields.produktname}</div>
                            <div className="text-sm text-muted-foreground mt-1">
                              {analyse.fields.analysedatum
                                ? format(parseISO(analyse.fields.analysedatum), 'dd.MM.yyyy', { locale: de })
                                : 'Kein Datum'}
                            </div>
                          </div>
                          {getRatingBadge(analyse.fields.gesamtbewertung)}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </TabsContent>

          {/* Zutaten Tab */}
          <TabsContent value="zutaten">
            {filteredZutaten.length === 0 ? (
              <Card>
                <CardContent className="py-12">
                  <EmptyState
                    title={searchQuery ? 'Keine Ergebnisse' : 'Noch keine Zutaten'}
                    description={searchQuery ? 'Versuche einen anderen Suchbegriff' : 'Füge deine erste Zutat hinzu'}
                    action={
                      !searchQuery && (
                        <Button onClick={() => setShowZutatDialog(true)}>
                          <Plus className="h-4 w-4 mr-1" /> Erste Zutat
                        </Button>
                      )
                    }
                  />
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Desktop Table */}
                <Card className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Kategorie</TableHead>
                        <TableHead>Bewertung</TableHead>
                        <TableHead>Regulierung</TableHead>
                        <TableHead className="w-[100px]">Aktionen</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredZutaten.map(zutat => (
                        <TableRow
                          key={zutat.record_id}
                          className="cursor-pointer"
                          onClick={() => setViewZutat(zutat)}
                        >
                          <TableCell className="font-medium">{zutat.fields.name}</TableCell>
                          <TableCell>
                            {zutat.fields.kategorie
                              ? KATEGORIE_OPTIONS[zutat.fields.kategorie as keyof typeof KATEGORIE_OPTIONS] || zutat.fields.kategorie
                              : '-'}
                          </TableCell>
                          <TableCell>{getHealthBadge(zutat.fields.gesundheitsbewertung)}</TableCell>
                          <TableCell>
                            {zutat.fields.regulierungsstatus
                              ? REGULIERUNGSSTATUS_OPTIONS[zutat.fields.regulierungsstatus as keyof typeof REGULIERUNGSSTATUS_OPTIONS]
                              : '-'}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setEditZutat(zutat);
                                  setShowZutatDialog(true);
                                }}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteZutat(zutat)}
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>

                {/* Mobile Cards */}
                <div className="md:hidden space-y-3">
                  {filteredZutaten.map(zutat => (
                    <Card
                      key={zutat.record_id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setViewZutat(zutat)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            {getHealthIcon(zutat.fields.gesundheitsbewertung)}
                            <div>
                              <div className="font-medium">{zutat.fields.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {zutat.fields.kategorie
                                  ? KATEGORIE_OPTIONS[zutat.fields.kategorie as keyof typeof KATEGORIE_OPTIONS]
                                  : 'Keine Kategorie'}
                              </div>
                            </div>
                          </div>
                          {getHealthBadge(zutat.fields.gesundheitsbewertung)}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Mobile FAB */}
      <Button
        className="md:hidden fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg"
        onClick={() => setShowAnalyseDialog(true)}
      >
        <Plus className="h-6 w-6" />
      </Button>

      {/* Dialogs */}
      <ZutatDialog
        open={showZutatDialog}
        onOpenChange={(open) => {
          setShowZutatDialog(open);
          if (!open) setEditZutat(null);
        }}
        zutat={editZutat}
        onSuccess={fetchData}
      />

      <AnalyseDialog
        open={showAnalyseDialog}
        onOpenChange={(open) => {
          setShowAnalyseDialog(open);
          if (!open) setEditAnalyse(null);
        }}
        analyse={editAnalyse}
        zutaten={zutaten}
        onSuccess={fetchData}
      />

      <ZutatDetailDialog
        open={!!viewZutat}
        onOpenChange={(open) => !open && setViewZutat(null)}
        zutat={viewZutat}
        onEdit={() => {
          setEditZutat(viewZutat);
          setViewZutat(null);
          setShowZutatDialog(true);
        }}
        onDelete={() => {
          setDeleteZutat(viewZutat);
          setViewZutat(null);
        }}
      />

      <AnalyseDetailDialog
        open={!!viewAnalyse}
        onOpenChange={(open) => !open && setViewAnalyse(null)}
        analyse={viewAnalyse}
        zutaten={zutaten}
        onEdit={() => {
          setEditAnalyse(viewAnalyse);
          setViewAnalyse(null);
          setShowAnalyseDialog(true);
        }}
        onDelete={() => {
          setDeleteAnalyse(viewAnalyse);
          setViewAnalyse(null);
        }}
      />

      <DeleteDialog
        open={!!deleteZutat}
        onOpenChange={(open) => !open && setDeleteZutat(null)}
        title="Zutat löschen?"
        description={`Möchtest du die Zutat "${deleteZutat?.fields.name}" wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`}
        onConfirm={handleDeleteZutat}
      />

      <DeleteDialog
        open={!!deleteAnalyse}
        onOpenChange={(open) => !open && setDeleteAnalyse(null)}
        title="Analyse löschen?"
        description={`Möchtest du die Analyse für "${deleteAnalyse?.fields.produktname}" wirklich löschen?`}
        onConfirm={handleDeleteAnalyse}
      />
    </div>
  );
}
