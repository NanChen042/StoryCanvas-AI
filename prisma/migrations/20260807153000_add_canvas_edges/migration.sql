CREATE TABLE "CanvasEdge" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "sourceHandle" TEXT,
    "targetHandle" TEXT,
    CONSTRAINT "CanvasEdge_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "CanvasEdge_projectId_source_target_sourceHandle_targetHandle_key"
ON "CanvasEdge"("projectId", "source", "target", "sourceHandle", "targetHandle");

CREATE INDEX "CanvasEdge_projectId_idx" ON "CanvasEdge"("projectId");
