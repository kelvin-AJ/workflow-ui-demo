import React, { useRef, useState } from 'react';
import { Clock, Briefcase, CheckSquare } from 'lucide-react';
import { CATEGORY_META } from '../data/mockData';
import { StepCategory, WorkflowEdge, WorkflowNode } from '../types/workflow';

interface WorkflowCanvasProps {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  onSelectEdge: (edgeId: string | null) => void;
  onMoveNode: (nodeId: string, x: number, y: number) => void;
  onDropNewStep: (category: StepCategory, x: number, y: number) => void;
  onConnectNodes: (fromId: string, toId: string) => void;
}

const NODE_WIDTH = 212;
const NODE_HEIGHT = 132;

export const WorkflowCanvas: React.FC<WorkflowCanvasProps> = ({
  nodes,
  edges,
  selectedNodeId,
  selectedEdgeId,
  onSelectNode,
  onSelectEdge,
  onMoveNode,
  onDropNewStep,
  onConnectNodes,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<{
    nodeId: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const [connectingFrom, setConnectingFrom] = useState<{
    nodeId: string;
    mouseX: number;
    mouseY: number;
  } | null>(null);

  const handleNodeMouseDown = (e: React.MouseEvent, node: WorkflowNode) => {
    e.stopPropagation();
    onSelectNode(node.id);
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    setDragging({
      nodeId: node.id,
      offsetX: e.clientX - rect.left - node.x,
      offsetY: e.clientY - rect.top - node.y,
    });
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    if (dragging) {
      const nextX = Math.max(16, e.clientX - rect.left - dragging.offsetX);
      const nextY = Math.max(16, e.clientY - rect.top - dragging.offsetY);
      onMoveNode(dragging.nodeId, Math.round(nextX), Math.round(nextY));
    } else if (connectingFrom) {
      setConnectingFrom({
        ...connectingFrom,
        mouseX: e.clientX - rect.left,
        mouseY: e.clientY - rect.top,
      });
    }
  };

  const handleCanvasMouseUp = () => {
    setDragging(null);
    setConnectingFrom(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const category = e.dataTransfer.getData('application/workflow-step-category') as StepCategory;
    if (!category || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.max(20, Math.round(e.clientX - rect.left - NODE_WIDTH / 2));
    const y = Math.max(20, Math.round(e.clientY - rect.top - NODE_HEIGHT / 2));
    onDropNewStep(category, x, y);
  };

  const handlePortMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    setConnectingFrom({
      nodeId,
      mouseX: e.clientX - rect.left,
      mouseY: e.clientY - rect.top,
    });
  };

  const handleNodeMouseUp = (e: React.MouseEvent, targetNodeId: string) => {
    if (connectingFrom && connectingFrom.nodeId !== targetNodeId) {
      e.stopPropagation();
      onConnectNodes(connectingFrom.nodeId, targetNodeId);
      setConnectingFrom(null);
    }
  };

  const getNodeById = (id: string) => nodes.find((n) => n.id === id);

  return (
    <div
      ref={canvasRef}
      onMouseMove={handleCanvasMouseMove}
      onMouseUp={handleCanvasMouseUp}
      onMouseLeave={handleCanvasMouseUp}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => {
        onSelectNode(null);
        onSelectEdge(null);
      }}
      className="workflow-canvas-bg relative flex-1 overflow-auto select-none"
    >
      {/* SVG Edges Layer */}
      <svg className="absolute inset-0 h-full w-full min-h-[800px] min-w-[960px] pointer-events-none">
        <defs>
          <marker
            id="arrowhead-green"
            markerWidth="8"
            markerHeight="6"
            refX="7"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 8 3, 0 6" fill="#2E8B57" />
          </marker>
          <marker
            id="arrowhead-red"
            markerWidth="8"
            markerHeight="6"
            refX="7"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 8 3, 0 6" fill="#DC2626" />
          </marker>
          <marker
            id="arrowhead-selected"
            markerWidth="8"
            markerHeight="6"
            refX="7"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 8 3, 0 6" fill="#0284C7" />
          </marker>
        </defs>
        {edges.map((edge) => {
          const fromNode = getNodeById(edge.from);
          const toNode = getNodeById(edge.to);
          if (!fromNode || !toNode) return null;
          const x1 = fromNode.x + NODE_WIDTH;
          const y1 = fromNode.y + NODE_HEIGHT / 2;
          const x2 = toNode.x;
          const y2 = toNode.y + NODE_HEIGHT / 2;
          const dx = Math.max(50, Math.abs(x2 - x1) * 0.45);
          const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
          const isSendBack = edge.nature === 'send-back';
          const isSelected = edge.id === selectedEdgeId;
          return (
            <g
              key={edge.id}
              className="pointer-events-auto cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onSelectEdge(edge.id);
              }}
            >
              {/* Wide invisible hit target */}
              <path d={d} fill="none" stroke="transparent" strokeWidth={16} />
              <path
                d={d}
                fill="none"
                stroke={isSelected ? '#0284C7' : isSendBack ? '#DC2626' : '#2E8B57'}
                strokeWidth={isSelected ? 2.6 : 1.7}
                strokeDasharray={isSendBack ? '5 4' : undefined}
                markerEnd={
                  isSelected
                    ? 'url(#arrowhead-selected)'
                    : isSendBack
                    ? 'url(#arrowhead-red)'
                    : 'url(#arrowhead-green)'
                }
              />
            </g>
          );
        })}

        {connectingFrom &&
          (() => {
            const fromNode = getNodeById(connectingFrom.nodeId);
            if (!fromNode) return null;
            const x1 = fromNode.x + NODE_WIDTH;
            const y1 = fromNode.y + NODE_HEIGHT / 2;
            const x2 = connectingFrom.mouseX;
            const y2 = connectingFrom.mouseY;
            const dx = Math.max(40, Math.abs(x2 - x1) * 0.4);
            return (
              <path
                d={`M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`}
                fill="none"
                stroke="#0EA5E9"
                strokeWidth={2}
                strokeDasharray="5 4"
              />
            );
          })()}
      </svg>

      {/* Clickable Edge Label Pills */}
      {edges.map((edge) => {
        const fromNode = getNodeById(edge.from);
        const toNode = getNodeById(edge.to);
        if (!fromNode || !toNode) return null;
        const midX = (fromNode.x + NODE_WIDTH + toNode.x) / 2;
        const midY = (fromNode.y + toNode.y + NODE_HEIGHT) / 2;
        const isSendBack = edge.nature === 'send-back';
        const isSelected = edge.id === selectedEdgeId;
        return (
          <button
            key={`lbl-${edge.id}`}
            type="button"
            style={{ left: midX, top: midY }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectEdge(edge.id);
            }}
            title={`Edit transition #${edge.ruleNumber}`}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-2.5 py-0.5 text-[10px] font-medium whitespace-nowrap transition-all cursor-pointer ${
              isSelected
                ? 'border-[#0284C7] bg-[#E0F2FE] text-[#0369A1] ring-2 ring-[#0EA5E9]/30 shadow-xs z-10'
                : isSendBack
                ? 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:border-[#F87171]'
                : 'border-[#D1FAE5] bg-white text-[#166534] hover:border-[#34D399]'
            }`}
          >
            {isSendBack ? '← ' : '→ '}
            {edge.label || 'Transition'}
          </button>
        );
      })}

      {/* Empty State */}
      {nodes.length === 0 && (
        <div className="pointer-events-none flex h-full w-full items-center justify-center">
          <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-white/80 px-6 py-5 text-center shadow-xs">
            <p className="text-[13px] font-medium text-[#374151]">Your workflow canvas is empty</p>
            <p className="mt-1 text-[12px] text-[#6B7280]">
              Click or drag a step from the left palette, or choose a quick template.
            </p>
          </div>
        </div>
      )}

      {/* Nodes */}
      {nodes.map((node) => {
        const meta = CATEGORY_META[node.category];
        const isSelected = node.id === selectedNodeId;
        const completedCount = node.mandatoryTasks.filter((t) => t.completed).length;
        return (
          <div
            key={node.id}
            style={{
              left: node.x,
              top: node.y,
              width: NODE_WIDTH,
              borderColor: isSelected ? meta.borderColor : '#E5E7EB',
              boxShadow: isSelected
                ? `0 0 0 1px ${meta.borderColor}, 0 6px 18px -6px rgba(14, 165, 233, 0.22)`
                : '0 2px 6px rgba(15, 23, 42, 0.05)',
            }}
            onMouseDown={(e) => handleNodeMouseDown(e, node)}
            onMouseUp={(e) => handleNodeMouseUp(e, node.id)}
            onClick={(e) => e.stopPropagation()}
            className="absolute rounded-[12px] border-[1.5px] bg-white transition-shadow cursor-grab active:cursor-grabbing"
          >
            {/* Header row */}
            <div className="flex items-center justify-between px-3.5 pt-3 pb-1">
              <div className="flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: meta.dotColor }}
                />
                <span className="text-[9.5px] font-bold uppercase tracking-[0.04em] text-[#374151]">
                  {meta.nodeBadge}
                </span>
              </div>
              <div className="flex items-center gap-1 text-[10.5px] text-[#9CA3AF]">
                <Clock className="h-3 w-3" />
                <span>{node.slaExpiration || '—'}</span>
              </div>
            </div>

            {/* Body */}
            <div className="px-3.5 pb-3 pt-1">
              <div className="text-[13.5px] font-bold text-[#111827] leading-snug truncate">
                {node.label || 'Untitled Step'}
              </div>
              <p className="mt-1 line-clamp-2 text-[11px] leading-[1.45] text-[#4B5563] min-h-[31px]">
                {node.description || 'Add a description for this workflow step'}
              </p>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-[#F3F4F6] px-3.5 py-2">
              <div className="inline-flex items-center gap-1.5 rounded bg-[#F3F4F6] px-2 py-0.5 text-[10.5px] font-medium text-[#374151]">
                <Briefcase className="h-3 w-3 text-[#4B5563]" />
                <span>{node.badgeRole || node.assignedRole || 'Unassigned'}</span>
              </div>

              {node.mandatoryTasks.length > 0 && (
                <div
                  title={`${completedCount} of ${node.mandatoryTasks.length} mandatory tasks complete`}
                  className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                    completedCount === node.mandatoryTasks.length
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-[#F0F9FF] text-[#0369A1]'
                  }`}
                >
                  <CheckSquare className="h-2.5 w-2.5" />
                  <span>
                    {completedCount}/{node.mandatoryTasks.length}
                  </span>
                </div>
              )}
            </div>

            {/* Right connection port */}
            <button
              type="button"
              title="Drag to connect to another step"
              onMouseDown={(e) => handlePortMouseDown(e, node.id)}
              className="absolute -right-[6px] top-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-[#9CA3AF] bg-white hover:border-[#0EA5E9] hover:scale-125 transition-transform cursor-crosshair"
            />
          </div>
        );
      })}
    </div>
  );
};
