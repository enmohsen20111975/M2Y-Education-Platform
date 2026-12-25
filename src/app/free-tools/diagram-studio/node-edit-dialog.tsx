"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DIAGRAM_NODE_KINDS, type DiagramNodeKind } from "@/domains/free-tools/diagram";

/**
 * Controlled node edit dialog for the Diagram Studio (Wave W7): the parent
 * owns `target` state so reopening the same node never shows stale text.
 */

export interface NodeEditTarget {
  id: string;
  label: string;
  kind: DiagramNodeKind;
}

export interface NodeEditDialogLabels {
  title: string;
  label: string;
  kind: string;
  save: string;
  cancel: string;
}

export function NodeEditDialog({
  open,
  target,
  labels,
  onChange,
  onSave,
  onClose,
}: {
  open: boolean;
  target: NodeEditTarget | null;
  labels: NodeEditDialogLabels;
  onChange: (label: string, kind: DiagramNodeKind) => void;
  onSave: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(value) => (value ? null : onClose())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{labels.title}</DialogTitle>
          <DialogDescription>{target?.id}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="node-label">{labels.label}</Label>
            <Input
              id="node-label"
              value={target?.label ?? ""}
              onChange={(event) => onChange(event.target.value, target?.kind ?? "process")}
              maxLength={80}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="node-kind">{labels.kind}</Label>
            <Select
              value={target?.kind ?? "process"}
              onValueChange={(value) => onChange(target?.label ?? "", value as DiagramNodeKind)}
            >
              <SelectTrigger id="node-kind" aria-label={labels.kind}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DIAGRAM_NODE_KINDS.map((candidate) => (
                  <SelectItem key={candidate} value={candidate}>
                    {candidate}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{labels.cancel}</Button>
          </DialogClose>
          <Button disabled={(target?.label ?? "").trim().length === 0} onClick={onSave}>
            {labels.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
