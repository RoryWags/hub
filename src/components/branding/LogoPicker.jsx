import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UploadFile as CoreUploadFile } from "@/api/integrations";
import { Pencil, ImagePlus, Loader2, Trash2, Check } from "lucide-react";

export default function LogoPicker({ current, onChange }) {
  const [open, setOpen] = React.useState(false);
  const [url, setUrl] = React.useState(current || "");
  const [isUploading, setIsUploading] = React.useState(false);
  const fileInputRef = React.useRef(null);

  React.useEffect(() => {
    setUrl(current || "");
  }, [current]);

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const { file_url } = await CoreUploadFile({ file });
      setUrl(file_url);
    } finally {
      setIsUploading(false);
      if (e.target) e.target.value = "";
    }
  };

  const handleSave = () => {
    if (!url) return;
    window.localStorage.setItem("app_logo_url", url);
    onChange?.(url);
    setOpen(false);
  };

  const handleReset = () => {
    window.localStorage.removeItem("app_logo_url");
    onChange?.(null);
    setUrl("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-teal-700 hover:text-teal-900" title="Change logo">
          <Pencil className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Set App Logo</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-lg border border-slate-200 overflow-hidden bg-white flex items-center justify-center">
              {url ? (
                <img src={url} alt="Logo preview" className="w-full h-full object-contain" />
              ) : (
                <span className="text-xs text-slate-400">No logo</span>
              )}
            </div>
            <div className="flex-1">
              <Input
                placeholder="Paste image URL…"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
              <Button variant="outline" onClick={handleUploadClick} disabled={isUploading}>
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Uploading…
                  </>
                ) : (
                  <>
                    <ImagePlus className="h-4 w-4 mr-2" /> Upload image
                  </>
                )}
              </Button>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={handleReset}>
                <Trash2 className="h-4 w-4 mr-2" /> Reset
              </Button>
              <Button onClick={handleSave} className="bg-teal-600 hover:bg-teal-700">
                <Check className="h-4 w-4 mr-2" /> Save
              </Button>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Tip: You can paste a hosted image URL or upload a file. The logo URL is saved locally in your browser.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}