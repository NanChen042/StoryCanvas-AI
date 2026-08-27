PRAGMA foreign_keys=OFF;

CREATE TABLE "Project" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "title" TEXT NOT NULL,
  "story" TEXT NOT NULL,
  "style" TEXT NOT NULL,
  "aspectRatio" TEXT NOT NULL DEFAULT '9:16',
  "status" TEXT NOT NULL DEFAULT 'draft',
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  "musicUrl" TEXT
);
CREATE TABLE "Character" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "projectId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "appearance" TEXT NOT NULL,
  "referenceImage" TEXT,
  "isLocked" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "Character_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "Shot" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "projectId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "dialogue" TEXT,
  "subtitle" TEXT,
  "scene" TEXT,
  "shotType" TEXT NOT NULL DEFAULT 'medium',
  "imageUrl" TEXT,
  "voiceUrl" TEXT,
  "duration" INTEGER NOT NULL DEFAULT 4,
  "motion" TEXT NOT NULL DEFAULT 'zoom-in',
  "status" TEXT NOT NULL DEFAULT 'draft',
  "order" INTEGER NOT NULL,
  CONSTRAINT "Shot_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "CanvasNode" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "projectId" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "entityType" TEXT NOT NULL,
  "x" REAL NOT NULL,
  "y" REAL NOT NULL,
  "shotId" TEXT,
  CONSTRAINT "CanvasNode_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "CanvasNode_shotId_fkey" FOREIGN KEY ("shotId") REFERENCES "Shot" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "TimelineItem" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "projectId" TEXT NOT NULL,
  "shotId" TEXT NOT NULL,
  "order" INTEGER NOT NULL,
  "duration" INTEGER NOT NULL,
  CONSTRAINT "TimelineItem_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "TimelineItem_shotId_fkey" FOREIGN KEY ("shotId") REFERENCES "Shot" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "ExportJob" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "projectId" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "progress" INTEGER NOT NULL DEFAULT 0,
  "stage" TEXT NOT NULL DEFAULT '准备素材',
  "outputUrl" TEXT,
  "error" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "ExportJob_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "CanvasNode_shotId_key" ON "CanvasNode"("shotId");
CREATE UNIQUE INDEX "TimelineItem_shotId_key" ON "TimelineItem"("shotId");

PRAGMA foreign_keys=ON;
