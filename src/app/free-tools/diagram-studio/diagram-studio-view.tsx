"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Download, Plus, Pencil, Trash2, FilePlus2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import {
  createEmptyDiagram,
  deserializeDiagram,
  DIAGRAM_TEMPLATES,
  diagramToSvg,
  DiagramValidationError,
  nextNodeId,
  serializeDiagram,
  validateDiagramModel,
  type DiagramModel,
  type DiagramNodeKind,
} from "@/domains/free-tools/diagram";
import { ConversionCta } from "../conversion-cta";
import { NodeEditDialog, type NodeEditTarget } from "./node-edit-dialog";

const DiagramCanvas = dynamic(() => import("./diagram-canvas"), { ssr: false });

export function DiagramStudioView() {
  const { copy } = useLocale();
  const c = copy.freeTools.diagram;
  const [doc, setDoc] = useState<{ model: DiagramModel; version: number }>(() => ({
    model: DIAGRAM_TEMPLATES[1].model,
    version: 0,
  }));
  const latestModel = useRef<DiagramModel>(DIAGRAM_TEMPLATES[1].model);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [counts, setCounts] = useState<{ nodes: number; edges: number }>(() => ({
    nodes: DIAGRAM_TEMPLATES[1].model.nodes.length,
    edges: DIAGRAM_TEMPLATES[1].model.edges.length,
  }));
  const [editTarget, setEditTarget] = useState<NodeEditTarget | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pushDoc = useCallback((model: DiagramModel) => {
    latestModel.current = model;
    setCounts({ nodes: model.nodes.length, edges: model.edges.length });
    setDoc((current) => ({ model, version: current.version + 1 }));
  }, []);

  const handleModelChange = useCallback((model: DiagramModel) => {
    latestModel.current = model;
    setCounts((current) =>
      current.nodes === model.nodes.length && current.edges === model.edges.length
        ? current
        : { nodes: model.nodes.length, edges: model.edges.length },
    );
  }, []);

  function handleNodeDoubleClick(nodeId: string) {
    const node = latestModel.current.nodes.find((candidate) => candidate.id === nodeId);
    if (node) setEditTarget({ id: node.id, label: node.label, kind: node.kind });
  }

  function loadPreset(presetId: string) {
    const preset = DIAGRAM_TEMPLATES.find((candidate) => candidate.id === presetId);
    if (!preset) return;
    setSelectedIds([]);
    setNotice(null);
    setError(null);
    pushDoc(preset.model);
  }

  function handleExportSvg() {
    const svg = diagramToSvg(latestModel.current);
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "m2y-diagram.svg";
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice("تم تصدير المخطط بصيغة SVG.");
    setError(null);
  }

  function handleAddNode() {
    const model = latestModel.current;
    const id = nextNodeId(model.nodes);
    const maxX = model.nodes.reduce((value, node) => Math.max(value, node.x), 0);
    pushDoc(validateDiagramModel({
      ...model,
      nodes: [...model.nodes, { id, label: c.nodeLabelLabel, kind: "process", x: maxX + 200, y: 120 }],
    }));
    setSelectedIds([id]);
    setEditTarget({ id, label: c.nodeLabelLabel, kind: "process" });
  }

  function handleEditChange(label: string, kind: DiagramNodeKind) {
    setEditTarget((current) => (current ? { ...current, label, kind } : current));
  }

  function handleSaveEdit() {
    if (!editTarget) return;
    const trimmed = editTarget.label.trim();
    if (trimmed.length === 0) return;
    const model = latestModel.current;
    pushDoc(validateDiagramModel({
      ...model,
      nodes: model.nodes.map((node) => (node.id === editTarget.id ? { ...node, label: trimmed, kind: editTarget.kind } : node)),
    }));
    setEditTarget(null);
  }

  function handleDeleteSelected() {
    if (selectedIds.length === 0) return;
    const model = latestModel.current;
    pushDoc(validateDiagramModel({
      ...model,
      nodes: model.nodes.filter((node) => !selectedIds.includes(node.id)),
      edges: model.edges.filter((edge) => !selectedIds.includes(edge.source) && !selectedIds.includes(edge.target)),
    }));
    setSelectedIds([]);
  }

  function handleExportJson() {
    const blob = new Blob([serializeDiagram(latestModel.current)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "m2y-diagram.json";
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice(c.exportDone);
    setError(null);
  }

  function handleImport() {
    try {
      const model = deserializeDiagram(importText);
      setSelectedIds([]);
      setImportOpen(false);
      setImportText("");
      setNotice(null);
      setError(null);
      pushDoc(model);
    } catch (caught) {
      setNotice(null);
      setError(
        `${c.invalidJson}${caught instanceof DiagramValidationError ? ` (${caught.code})` : ""}`,
      );
    }
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <Button asChild variant="ghost" size="sm" className="-ms-2">
          <Link href="/free-tools">
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            {copy.freeTools.backToHub}
          </Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">{c.title}</h1>
        <p className="text-sm text-muted-foreground">{c.subtitle}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
            {c.presetLabel}
            <Badge variant="outline">{`${c.nodesCount}: ${counts.nodes}`}</Badge>
            <Badge variant="outline">{`${c.edgesCount}: ${counts.edges}`}</Badge>
          </CardTitle>
          <CardDescription>{c.canvasHint}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Select onValueChange={loadPreset}>
              <SelectTrigger className="w-72" aria-label={c.presetLabel}>
                <SelectValue placeholder={c.presetLabel} />
              </SelectTrigger>
              <SelectContent>
                {DIAGRAM_TEMPLATES.map((candidate) => (
                  <SelectItem key={candidate.id} value={candidate.id}>
                    {candidate.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button size="sm" onClick={handleAddNode}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {c.addNode}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={selectedIds.length !== 1}
              onClick={() => handleNodeDoubleClick(selectedIds[0])}
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              {c.renameSelected}
            </Button>
            <Button size="sm" variant="outline" disabled={selectedIds.length === 0} onClick={handleDeleteSelected}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {c.deleteSelected}
            </Button>
            <Button size="sm" variant="outline" onClick={() => { setSelectedIds([]); pushDoc(createEmptyDiagram(doc.model.title)); }}>
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              {c.clearCanvas}
            </Button>
            <Button size="sm" variant="secondary" onClick={handleExportJson}>
              <Download className="h-4 w-4" aria-hidden="true" />
              {c.exportJson}
            </Button>
            <Button size="sm" variant="secondary" onClick={handleExportSvg}>
              <Download className="h-4 w-4" aria-hidden="true" />
              تصدير SVG
            </Button>
            <Button size="sm" variant="secondary" onClick={() => { setImportOpen(true); setImportText(""); }}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              {c.importJson}
            </Button>
          </div>

          {notice ? <StatusBanner state="success" title={notice} /> : null}
          {error ? <StatusBanner state="error" message={error} /> : null}
          {selectedIds.length === 0 ? (
            <p className="text-xs text-muted-foreground">{c.selectedEmpty}</p>
          ) : null}

          <DiagramCanvas
            doc={doc}
            onModelChange={handleModelChange}
            onNodeDoubleClick={handleNodeDoubleClick}
            onSelectionChange={setSelectedIds}
            canvasLabel={c.title}
          />
        </CardContent>
      </Card>

      <NodeEditDialog
        open={editTarget !== null}
        target={editTarget}
        labels={{ title: c.renameTitle, label: c.nodeLabelLabel, kind: c.nodeKindLabel, save: c.save, cancel: copy.actions.cancel }}
        onChange={handleEditChange}
        onSave={handleSaveEdit}
        onClose={() => setEditTarget(null)}
      />

      <Dialog open={importOpen} onOpenChange={(open) => (open ? null : setImportOpen(false))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{c.importJson}</DialogTitle>
            <DialogDescription>{c.importPlaceholder}</DialogDescription>
          </DialogHeader>
          <Textarea
            value={importText}
            onChange={(event) => setImportText(event.target.value)}
            placeholder={c.importPlaceholder}
            rows={10}
            dir="ltr"
            className="font-mono text-xs"
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{copy.actions.cancel}</Button>
            </DialogClose>
            <Button onClick={handleImport} disabled={importText.trim().length === 0}>{c.importButton}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConversionCta />
    </div>
  );
}
