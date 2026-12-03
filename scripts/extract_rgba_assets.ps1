$ErrorActionPreference = 'Stop'

Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Linq;
using System.Runtime.InteropServices;

public static class RgbaExtractor
{
    private static int ClampByte(double v)
    {
        if (v <= 0) return 0;
        if (v >= 255) return 255;
        return (int)Math.Round(v);
    }

    public static void ProcessWallpaperJpg(string srcPath, string dstPath, int targetW, int targetH, long quality)
    {
        using (var src = new Bitmap(srcPath))
        using (var dst = new Bitmap(targetW, targetH, PixelFormat.Format24bppRgb))
        {
            using (var g = Graphics.FromImage(dst))
            {
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                g.SmoothingMode = SmoothingMode.HighQuality;
                g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                g.DrawImage(src, 0, 0, targetW, targetH);
            }
            var jpgEncoder = ImageCodecInfo.GetImageEncoders().First(c => c.FormatID == ImageFormat.Jpeg.Guid);
            var encParams = new EncoderParameters(1);
            encParams.Param[0] = new EncoderParameter(Encoder.Quality, quality);
            dst.Save(dstPath, jpgEncoder, encParams);
        }
        var fi = new System.IO.FileInfo(dstPath);
        Console.WriteLine(string.Format("WALLPAPER: {0} -> {1}x{2}, {3:F1} KB",
            System.IO.Path.GetFileName(dstPath), targetW, targetH, fi.Length / 1024.0));
    }

    public static void ExtractMagentaPng(string srcPath, string dstPath, int maxLongestEdge, int trimPad)
    {
        using (var srcOrig = new Bitmap(srcPath))
        using (var bmp = new Bitmap(srcOrig.Width, srcOrig.Height, PixelFormat.Format32bppArgb))
        {
            using (var g = Graphics.FromImage(bmp))
            {
                g.DrawImage(srcOrig, 0, 0, srcOrig.Width, srcOrig.Height);
            }

            int w = bmp.Width;
            int h = bmp.Height;

            // Sample corners (3x3 average at each corner) to measure actual magenta background
            int[,] corners = new int[,] { {2,2}, {w-3,2}, {2,h-3}, {w-3,h-3} };
            double sumR = 0, sumG = 0, sumB = 0;
            for (int c = 0; c < 4; c++)
            {
                Color p = bmp.GetPixel(corners[c,0], corners[c,1]);
                sumR += p.R; sumG += p.G; sumB += p.B;
            }
            double bgR = sumR / 4.0;
            double bgG = sumG / 4.0;
            double bgB = sumB / 4.0;

            if (!(bgR > 150 && bgB > 150 && bgG < 110))
            {
                throw new InvalidOperationException(string.Format(
                    "Unexpected non-magenta corner color RGB({0:F0},{1:F0},{2:F0}) in {3}",
                    bgR, bgG, bgB, srcPath));
            }

            double bgScore = Math.Max(1.0, Math.Min(bgR, bgB) - bgG);

            var rect = new Rectangle(0, 0, w, h);
            BitmapData data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
            int stride = Math.Abs(data.Stride);
            int totalBytes = stride * h;
            byte[] buf = new byte[totalBytes];
            Marshal.Copy(data.Scan0, buf, 0, totalBytes);

            int minX = w, minY = h, maxX = -1, maxY = -1;

            for (int y = 0; y < h; y++)
            {
                int row = y * stride;
                for (int x = 0; x < w; x++)
                {
                    int idx = row + x * 4;
                    int B = buf[idx];
                    int G = buf[idx + 1];
                    int R = buf[idx + 2];

                    double m = Math.Min(R, B) - G;
                    double norm = m / bgScore;

                    int outR = R, outG = G, outB = B, outA;

                    if (norm >= 0.72)
                    {
                        outA = 0;
                        outR = 0; outG = 0; outB = 0;
                    }
                    else if (norm <= 0.06)
                    {
                        outA = 255;
                        if (m > 0)
                        {
                            int cap = G;
                            outR = Math.Min(R, cap + (int)((R - cap) * 0.25));
                            outB = Math.Min(B, cap + (int)((B - cap) * 0.25));
                        }
                    }
                    else
                    {
                        double a = 1.0 - (norm - 0.06) / 0.66;
                        outA = ClampByte(a * 255.0);
                        outR = ClampByte((R - (1.0 - a) * bgR) / a);
                        outG = ClampByte((G - (1.0 - a) * bgG) / a);
                        outB = ClampByte((B - (1.0 - a) * bgB) / a);
                    }

                    buf[idx] = (byte)outB;
                    buf[idx + 1] = (byte)outG;
                    buf[idx + 2] = (byte)outR;
                    buf[idx + 3] = (byte)outA;

                    if (outA > 8)
                    {
                        if (x < minX) minX = x;
                        if (x > maxX) maxX = x;
                        if (y < minY) minY = y;
                        if (y > maxY) maxY = y;
                    }
                }
            }

            Marshal.Copy(buf, 0, data.Scan0, totalBytes);
            bmp.UnlockBits(data);

            if (maxX < minX || maxY < minY)
            {
                throw new InvalidOperationException("No opaque pixels remained after extraction: " + srcPath);
            }

            minX = Math.Max(0, minX - trimPad);
            minY = Math.Max(0, minY - trimPad);
            maxX = Math.Min(w - 1, maxX + trimPad);
            maxY = Math.Min(h - 1, maxY + trimPad);

            int cropW = maxX - minX + 1;
            int cropH = maxY - minY + 1;

            int outW = cropW, outH = cropH;
            int longest = Math.Max(cropW, cropH);
            if (maxLongestEdge > 0 && longest > maxLongestEdge)
            {
                double scale = (double)maxLongestEdge / longest;
                outW = Math.Max(1, (int)Math.Round(cropW * scale));
                outH = Math.Max(1, (int)Math.Round(cropH * scale));
            }

            using (var cropped = bmp.Clone(new Rectangle(minX, minY, cropW, cropH), PixelFormat.Format32bppArgb))
            using (var finalBmp = new Bitmap(outW, outH, PixelFormat.Format32bppArgb))
            {
                using (var g = Graphics.FromImage(finalBmp))
                {
                    g.CompositingMode = CompositingMode.SourceCopy;
                    g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                    g.SmoothingMode = SmoothingMode.HighQuality;
                    g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                    g.DrawImage(cropped, 0, 0, outW, outH);
                }
                finalBmp.Save(dstPath, ImageFormat.Png);

                // Verify corner alphas & opaque pixel ratio
                var cAlpha = new int[] {
                    finalBmp.GetPixel(0, 0).A,
                    finalBmp.GetPixel(outW - 1, 0).A,
                    finalBmp.GetPixel(0, outH - 1).A,
                    finalBmp.GetPixel(outW - 1, outH - 1).A
                };
                int nonTransparent = 0;
                for (int y = 0; y < outH; y++)
                    for (int x = 0; x < outW; x++)
                        if (finalBmp.GetPixel(x, y).A > 12) nonTransparent++;

                double pct = (100.0 * nonTransparent) / (outW * outH);
                var fi = new System.IO.FileInfo(dstPath);
                Console.WriteLine(string.Format(
                    "PNG: {0} -> {1}x{2}, {3:F1} KB, cornerAlphas=[{4},{5},{6},{7}], opaque={8:F1}%",
                    System.IO.Path.GetFileName(dstPath), outW, outH, fi.Length / 1024.0,
                    cAlpha[0], cAlpha[1], cAlpha[2], cAlpha[3], pct));
            }
        }
    }
}
"@

$artifactDir = "C:\Users\ACER\.gemini\antigravity\brain\b3ae5e24-fa31-4a41-a4a1-b601931f88c4"
$outDir = "C:\Users\ACER\antigravity-custom-theme-mod\themes\assets\thanh-truc"

[RgbaExtractor]::ProcessWallpaperJpg(
    (Join-Path $artifactDir "bg_dual_aura_1796115417603.jpg"),
    (Join-Path $outDir "bg-dual-aura.jpg"),
    1600, 900, 88
)

[RgbaExtractor]::ExtractMagentaPng(
    (Join-Path $artifactDir "corner_leaves_lightning_tr_1796115437112.jpg"),
    (Join-Path $outDir "corner-leaves-lightning-tr.png"),
    280, 4
)

[RgbaExtractor]::ExtractMagentaPng(
    (Join-Path $artifactDir "corner_leaves_lightning_bl_1796115448836.jpg"),
    (Join-Path $outDir "corner-leaves-lightning-bl.png"),
    280, 4
)
