import { useRef, useState } from "react";
import { Image, Download } from "lucide-react";

export function CreativeStudioView() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [topText, setTopText] = useState("LOCAL FIRST");
  const [bottomText, setBottomText] = useState("NEXUS DESKTOP");
  const [hasImage, setHasImage] = useState(false);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new window.Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = Math.min(img.width, 640);
      canvas.height = (img.height / img.width) * canvas.width;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.font = "bold 28px Impact, sans-serif";
      ctx.fillStyle = "white";
      ctx.strokeStyle = "black";
      ctx.lineWidth = 4;
      ctx.textAlign = "center";
      if (topText) {
        ctx.strokeText(topText, canvas.width / 2, 40);
        ctx.fillText(topText, canvas.width / 2, 40);
      }
      if (bottomText) {
        ctx.strokeText(bottomText, canvas.width / 2, canvas.height - 20);
        ctx.fillText(bottomText, canvas.width / 2, canvas.height - 20);
      }
      setHasImage(true);
    };
    img.src = URL.createObjectURL(file);
  };

  const downloadImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "nexus-meme.png";
    a.click();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 flex flex-wrap gap-3 items-center">
        <input
          type="text"
          value={topText}
          onChange={(e) => setTopText(e.target.value)}
          placeholder="Top text"
          className="flex-1 min-w-[160px] px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
        />
        <input
          type="text"
          value={bottomText}
          onChange={(e) => setBottomText(e.target.value)}
          placeholder="Bottom text"
          className="flex-1 min-w-[160px] px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
        />
        <label className="cursor-pointer px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white inline-flex items-center gap-1.5">
          <Image className="h-4 w-4" />
          Load Image
          <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
        </label>
        {hasImage && (
          <button
            onClick={downloadImage}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white inline-flex items-center gap-1.5"
          >
            <Download className="h-4 w-4" />
            Export PNG
          </button>
        )}
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 flex items-center justify-center min-h-[300px]">
        <canvas ref={canvasRef} className={hasImage ? "max-w-full rounded-lg" : "hidden"} />
        {!hasImage && (
          <span className="text-sm text-zinc-500">
            Load an image to generate a meme or overlay text.
          </span>
        )}
      </div>
    </div>
  );
}
