import React, { useCallback } from "react";
import { Upload, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileUpload: (content: string) => void;
  className?: string;
}

export function FileUpload({ onFileUpload, className }: FileUploadProps) {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        const file = files[0];
        if (file.type === "text/plain" || file.name.endsWith(".txt")) {
          const reader = new FileReader();
          reader.onload = (event) => {
            const content = event.target?.result as string;
            onFileUpload(content);
          };
          reader.readAsText(file);
        }
      }
    },
    [onFileUpload]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        const file = files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          onFileUpload(content);
        };
        reader.readAsText(file);
      }
    },
    [onFileUpload]
  );

  return (
    <Card className={cn("glass border-dashed border-2", className)}>
      <CardContent className="p-8">
        <div
          className="flex flex-col items-center justify-center space-y-4 text-center cursor-pointer transition-colors hover:bg-muted/50 rounded-lg p-8"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => document.getElementById("file-input")?.click()}
        >
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Upload className="w-8 h-8 text-primary" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Upload WhatsApp Chat</h3>
            <p className="text-muted-foreground">
              Drag and drop your WhatsApp chat export file here, or click to
              browse
            </p>
            <p className="text-xs text-muted-foreground">
              Supports .txt files exported from WhatsApp
            </p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <FileText className="w-4 h-4" />
            <span>Text files only</span>
          </div>
        </div>
        <input
          id="file-input"
          type="file"
          accept=".txt"
          className="hidden"
          onChange={handleFileInput}
        />
      </CardContent>
    </Card>
  );
}
