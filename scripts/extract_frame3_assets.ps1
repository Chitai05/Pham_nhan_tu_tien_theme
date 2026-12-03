$ErrorActionPreference = 'Stop'

Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public static class Frame3Extractor
{
    private static int ClampByte(double v)
    {
        if (v <= 0) return 0;
        if (v >= 255) return 255;
        return (int)Math.Round(v);
    }

    private static double Clamp01(double v)
    {
        if (v <= 0) return 0;
        if (v >= 1) return 1;
        return v;
    }

    private static Bitmap LoadArgb(string path)
    {
        using (var orig = new Bitmap(path))
        {
            var bmp = new Bitmap(orig.Width, orig.Height, PixelFormat.Format32bppArgb);
            using (var g = Graphics.FromImage(bmp))
            {
                g.DrawImage(orig, 0, 0, orig.Width, orig.Height);
            }
            return bmp;
        }
    }

    private static void DetectRails(
        Bitmap src,
        out int topY, out int botY, out int leftX, out int rightX)
    {
        int W = src.Width;
        int H = src.Height;

        BitmapData sData = src.LockBits(new Rectangle(0, 0, W, H), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        int stride = Math.Abs(sData.Stride);
        byte[] buf = new byte[stride * H];
        Marshal.Copy(sData.Scan0, buf, 0, buf.Length);
        src.UnlockBits(sData);

        Func<int, int, int[]> getRgb = (x, y) =>
        {
            int idx = y * stride + x * 4;
            return new int[] { buf[idx + 2], buf[idx + 1], buf[idx] };
        };

        int bestTopY = 93, bestTopCnt = -1;
        for (int y = (int)(H * 0.10); y <= (int)(H * 0.24); y++)
        {
            int cnt = 0;
            for (int x = (int)(W * 0.08); x <= (int)(W * 0.90); x++)
            {
                var c = getRgb(x, y);
                if (c[1] > 60 && c[1] > c[0] + 15) cnt++;
            }
            if (cnt > bestTopCnt) { bestTopCnt = cnt; bestTopY = y; }
        }
        topY = bestTopY;

        int bestBotY = 479, bestBotCnt = -1;
        for (int y = (int)(H * 0.76); y <= (int)(H * 0.92); y++)
        {
            int cnt = 0;
            for (int x = (int)(W * 0.08); x <= (int)(W * 0.90); x++)
            {
                var c = getRgb(x, y);
                if (c[1] > 60 && c[1] > c[0] + 15) cnt++;
            }
            if (cnt > bestBotCnt) { bestBotCnt = cnt; bestBotY = y; }
        }
        botY = bestBotY;

        int bestLeftX = 70, bestLeftCnt = -1;
        for (int x = (int)(W * 0.04); x <= (int)(W * 0.14); x++)
        {
            int cnt = 0;
            for (int y = (int)(H * 0.18); y <= (int)(H * 0.82); y++)
            {
                var c = getRgb(x, y);
                if (c[1] > 60 && c[1] > c[0] + 15) cnt++;
            }
            if (cnt > bestLeftCnt) { bestLeftCnt = cnt; bestLeftX = x; }
        }
        leftX = bestLeftX;

        int bestRightX = 965, bestRightCnt = -1;
        for (int x = (int)(W * 0.86); x <= (int)(W * 0.97); x++)
        {
            int cnt = 0;
            for (int y = (int)(H * 0.18); y <= (int)(H * 0.82); y++)
            {
                var c = getRgb(x, y);
                if (c[1] > 60 && c[1] > c[0] + 15) cnt++;
            }
            if (cnt > bestRightCnt) { bestRightCnt = cnt; bestRightX = x; }
        }
        rightX = bestRightX;
    }

    private static Bitmap ExtractBlackMatteClean(Bitmap src, int botY, int rightX)
    {
        int w = src.Width;
        int h = src.Height;
        var dst = new Bitmap(w, h, PixelFormat.Format32bppArgb);

        BitmapData sData = src.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        BitmapData dData = dst.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);

        int sStride = Math.Abs(sData.Stride);
        int dStride = Math.Abs(dData.Stride);
        byte[] sBuf = new byte[sStride * h];
        byte[] dBuf = new byte[dStride * h];
        Marshal.Copy(sData.Scan0, sBuf, 0, sBuf.Length);

        // Bottom-right 12% outer zone & inner star diamond guard
        int wmRegionX = (int)Math.Floor(w * 0.88);
        int wmRegionY = (int)Math.Floor(h * 0.80);
        int starMinX = rightX - 48;
        int starMaxX = rightX - 10;
        int starMinY = botY - 26;
        int starMaxY = botY - 4;

        for (int y = 0; y < h; y++)
        {
            int sRow = y * sStride;
            int dRow = y * dStride;
            for (int x = 0; x < w; x++)
            {
                int di = dRow + x * 4;
                int si = sRow + x * 4;
                int B = sBuf[si];
                int G = sBuf[si + 1];
                int R = sBuf[si + 2];

                // Pre-alpha neutral gray watermark removal (preserve gold embers R > B+35 & jade leaves G > R+15)
                if (x >= wmRegionX && y >= wmRegionY)
                {
                    bool isGold = (R > B + 35);
                    bool isLeafGreen = (G > R + 15);
                    bool isNeutralGray = (Math.Abs(R - G) < 20 && Math.Abs(G - B) < 20 && R < 190);
                    bool inStarBox = (x >= starMinX && x <= starMaxX && y >= starMinY && y <= starMaxY);
                    if ((isNeutralGray && !isGold && !isLeafGreen) || (inStarBox && (G - R) < 14 && (R - B) < 30))
                    {
                        dBuf[di] = 0; dBuf[di + 1] = 0; dBuf[di + 2] = 0; dBuf[di + 3] = 0;
                        continue;
                    }
                }

                int maxC = Math.Max(R, Math.Max(G, B));
                if (maxC <= 8)
                {
                    dBuf[di] = 0; dBuf[di + 1] = 0; dBuf[di + 2] = 0; dBuf[di + 3] = 0;
                    continue;
                }

                double alpha = Math.Pow(Clamp01((maxC - 8.0) / 150.0), 0.82);
                double denom = Math.Max(alpha, 0.22);
                int outR = ClampByte(R / denom);
                int outG = ClampByte(G / denom);
                int outB = ClampByte(B / denom);
                int outA = ClampByte(alpha * 255.0);

                dBuf[di] = (byte)outB;
                dBuf[di + 1] = (byte)outG;
                dBuf[di + 2] = (byte)outR;
                dBuf[di + 3] = (byte)outA;
            }
        }

        Marshal.Copy(dBuf, 0, dData.Scan0, dBuf.Length);
        src.UnlockBits(sData);
        dst.UnlockBits(dData);
        return dst;
    }

    private static Bitmap CropBitmap(Bitmap src, Rectangle rect)
    {
        int x0 = Math.Max(0, rect.X);
        int y0 = Math.Max(0, rect.Y);
        int x1 = Math.Min(src.Width, rect.Right);
        int y1 = Math.Min(src.Height, rect.Bottom);
        int w = Math.Max(1, x1 - x0);
        int h = Math.Max(1, y1 - y0);

        var dst = new Bitmap(w, h, PixelFormat.Format32bppArgb);
        using (var g = Graphics.FromImage(dst))
        {
            g.CompositingMode = CompositingMode.SourceCopy;
            g.DrawImage(src, new Rectangle(0, 0, w, h), new Rectangle(x0, y0, w, h), GraphicsUnit.Pixel);
        }
        return dst;
    }

    private static Bitmap ResizeExact(Bitmap src, int outW, int outH)
    {
        var dst = new Bitmap(outW, outH, PixelFormat.Format32bppArgb);
        using (var g = Graphics.FromImage(dst))
        {
            g.CompositingMode = CompositingMode.SourceCopy;
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            g.SmoothingMode = SmoothingMode.HighQuality;
            g.PixelOffsetMode = PixelOffsetMode.HighQuality;
            g.DrawImage(src, 0, 0, outW, outH);
        }
        return dst;
    }

    private static int FindCleanestHorizontalWindow(Bitmap bmp, int centerY, int minX, int maxX, int winW)
    {
        int bestX = minX;
        double bestScore = double.MaxValue;
        for (int x0 = minX; x0 <= maxX - winW; x0 += 4)
        {
            double energy = 0;
            for (int x = x0; x < x0 + winW; x += 2)
            {
                Color core = bmp.GetPixel(x, centerY);
                if (core.A < 80 || core.G <= core.R) energy += 500;
                for (int dy = 7; dy <= 20; dy++)
                {
                    if (centerY - dy >= 0) energy += bmp.GetPixel(x, centerY - dy).A;
                    if (centerY + dy < bmp.Height) energy += bmp.GetPixel(x, centerY + dy).A;
                }
            }
            if (energy < bestScore)
            {
                bestScore = energy;
                bestX = x0;
            }
        }
        return bestX;
    }

    private static int FindCleanestVerticalWindow(Bitmap bmp, int centerX, int minY, int maxY, int winH)
    {
        int bestY = minY;
        double bestScore = double.MaxValue;
        for (int y0 = minY; y0 <= maxY - winH; y0 += 4)
        {
            double energy = 0;
            for (int y = y0; y < y0 + winH; y += 2)
            {
                Color core = bmp.GetPixel(centerX, y);
                if (core.A < 80 || core.G <= core.R) energy += 500;
                for (int dx = 7; dx <= 20; dx++)
                {
                    if (centerX - dx >= 0) energy += bmp.GetPixel(centerX - dx, y).A;
                    if (centerX + dx < bmp.Width) energy += bmp.GetPixel(centerX + dx, y).A;
                }
            }
            if (energy < bestScore)
            {
                bestScore = energy;
                bestY = y0;
            }
        }
        return bestY;
    }

    private static void FeatherStripPerpendicular(Bitmap bmp, bool horizontal, int fadePx)
    {
        int w = bmp.Width, h = bmp.Height;
        for (int y = 0; y < h; y++)
        {
            for (int x = 0; x < w; x++)
            {
                int dEdge = horizontal ? Math.Min(y, h - 1 - y) : Math.Min(x, w - 1 - x);
                if (dEdge < fadePx)
                {
                    double f = (dEdge + 0.5) / fadePx;
                    Color c = bmp.GetPixel(x, y);
                    if (c.A > 0)
                        bmp.SetPixel(x, y, Color.FromArgb(ClampByte(c.A * f), c.R, c.G, c.B));
                }
            }
        }
    }

    private static Bitmap MakeCleanLCorner(Bitmap cleanBmp, int leftX, int topY, int half, int tileSize)
    {
        using (var raw = CropBitmap(cleanBmp, new Rectangle(leftX - half, topY - half, tileSize, tileSize)))
        {
            int bandSize = half * 2 + 1;
            for (int y = 0; y < raw.Height; y++)
            {
                for (int x = 0; x < raw.Width; x++)
                {
                    if (x >= bandSize && y >= bandSize)
                    {
                        raw.SetPixel(x, y, Color.Transparent);
                        continue;
                    }
                    double f = 1.0;
                    if (x < 2) f = Math.Min(f, (x + 0.5) / 2.5);
                    if (y < 2) f = Math.Min(f, (y + 0.5) / 2.5);
                    if (x >= bandSize && y >= bandSize - 3)
                        f = Math.Min(f, Math.Max(0.0, (double)(bandSize - y) / 3.0));
                    if (y >= bandSize && x >= bandSize - 3)
                        f = Math.Min(f, Math.Max(0.0, (double)(bandSize - x) / 3.0));
                    if (f < 0.999)
                    {
                        Color c = raw.GetPixel(x, y);
                        if (c.A > 0)
                            raw.SetPixel(x, y, Color.FromArgb(ClampByte(c.A * f), c.R, c.G, c.B));
                    }
                }
            }
            var copy = new Bitmap(raw.Width, raw.Height, PixelFormat.Format32bppArgb);
            using (var g = Graphics.FromImage(copy))
            {
                g.CompositingMode = CompositingMode.SourceCopy;
                g.DrawImage(raw, 0, 0);
            }
            return copy;
        }
    }

    private static Bitmap BuildClean9Slice(
        Bitmap cleanBmp, int topY, int botY, int leftX, int rightX)
    {
        int outW = 384;
        int outH = 224;
        int S = 32;
        int half = 7;
        int stripThickness = 15;
        int cornerTileSize = 24;

        int topWinX = FindCleanestHorizontalWindow(cleanBmp, topY, leftX + 40, rightX - 280, 120);
        int botWinX = FindCleanestHorizontalWindow(cleanBmp, botY, leftX + 40, rightX - 280, 120);
        int leftWinY = FindCleanestVerticalWindow(cleanBmp, leftX, topY + 40, botY - 40, 100);
        int rightWinY = FindCleanestVerticalWindow(cleanBmp, rightX, topY + 70, botY - 70, 90);

        Console.WriteLine(string.Format(
            "9SLICE WINDOWS: topX={0}, botX={1}, leftY={2}, rightY={3}",
            topWinX, botWinX, leftWinY, rightWinY));

        var nine = new Bitmap(outW, outH, PixelFormat.Format32bppArgb);

        // Straight clean bamboo rails (filtered of tall silk waves so vertical/horizontal stretch stays distortion-free)
        using (var topStrip = CropBitmap(cleanBmp, new Rectangle(topWinX, topY - half, 120, stripThickness)))
        using (var botStrip = CropBitmap(cleanBmp, new Rectangle(botWinX, botY - half, 120, stripThickness)))
        using (var leftStrip = CropBitmap(cleanBmp, new Rectangle(leftX - half, leftWinY, stripThickness, 100)))
        using (var rightStrip = (Bitmap)leftStrip.Clone())
        using (var tlTile = MakeCleanLCorner(cleanBmp, leftX, topY, half, cornerTileSize))
        using (var trTile = (Bitmap)tlTile.Clone())
        using (var blTile = (Bitmap)tlTile.Clone())
        using (var brTile = (Bitmap)tlTile.Clone())
        {
            rightStrip.RotateFlip(RotateFlipType.RotateNoneFlipX);
            FeatherStripPerpendicular(topStrip, true, 3);
            FeatherStripPerpendicular(botStrip, true, 3);
            FeatherStripPerpendicular(leftStrip, false, 3);
            FeatherStripPerpendicular(rightStrip, false, 3);

            trTile.RotateFlip(RotateFlipType.RotateNoneFlipX);
            blTile.RotateFlip(RotateFlipType.RotateNoneFlipY);
            brTile.RotateFlip(RotateFlipType.RotateNoneFlipXY);

            int bandInset = 6;
            int bandThick = 16;

            using (var g = Graphics.FromImage(nine))
            {
                g.Clear(Color.Transparent);
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                g.SmoothingMode = SmoothingMode.HighQuality;
                g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                g.CompositingMode = CompositingMode.SourceOver;

                g.DrawImage(topStrip, new Rectangle(S, bandInset, outW - 2 * S, bandThick));
                g.DrawImage(botStrip, new Rectangle(S, outH - bandInset - bandThick, outW - 2 * S, bandThick));
                g.DrawImage(leftStrip, new Rectangle(bandInset, S, bandThick, outH - 2 * S));
                g.DrawImage(rightStrip, new Rectangle(outW - bandInset - bandThick, S, bandThick, outH - 2 * S));

                g.DrawImage(tlTile, new Rectangle(bandInset, bandInset, S - bandInset, S - bandInset));
                g.DrawImage(trTile, new Rectangle(outW - S, bandInset, S - bandInset, S - bandInset));
                g.DrawImage(blTile, new Rectangle(bandInset, outH - S, S - bandInset, S - bandInset));
                g.DrawImage(brTile, new Rectangle(outW - S, outH - S, S - bandInset, S - bandInset));
            }
        }

        // Strict center transparency (centerA = 0)
        for (int y = S; y < outH - S; y++)
            for (int x = S; x < outW - S; x++)
                nine.SetPixel(x, y, Color.Transparent);

        // Guarantee 4 outer corners are transparent
        nine.SetPixel(0, 0, Color.Transparent);
        nine.SetPixel(outW - 1, 0, Color.Transparent);
        nine.SetPixel(0, outH - 1, Color.Transparent);
        nine.SetPixel(outW - 1, outH - 1, Color.Transparent);

        return nine;
    }

    private static void AttenuateRailCore(
        Bitmap bmp, Rectangle cropRect,
        int topY, int botY, int leftX, int rightX,
        bool punchTop, bool punchBot, bool punchLeft, bool punchRight,
        int topStartX, int topEndX, int rightStartY, int rightEndY,
        Rectangle preserveBox)
    {
        int w = bmp.Width, h = bmp.Height;
        for (int y = 0; y < h; y++)
        {
            int sy = cropRect.Y + y;
            for (int x = 0; x < w; x++)
            {
                int sx = cropRect.X + x;
                if (preserveBox.Width > 0 && preserveBox.Contains(sx, sy)) continue;

                Color c = bmp.GetPixel(x, y);
                if (c.A == 0) continue;

                bool isGold = (c.R >= 150 && (c.R - c.B) >= 35);
                if (isGold) continue;

                double keepFactor = 1.0;

                if (punchTop && sx >= topStartX && sx <= topEndX)
                {
                    double d = Math.Abs(sy - (double)topY);
                    if (d <= 3.0) keepFactor = Math.Min(keepFactor, 0.14);
                    else if (d < 5.5) keepFactor = Math.Min(keepFactor, 0.14 + 0.86 * ((d - 3.0) / 2.5));
                }
                if (punchBot && sx >= leftX && sx <= rightX + 6)
                {
                    double d = Math.Abs(sy - (double)botY);
                    if (d <= 3.0) keepFactor = Math.Min(keepFactor, 0.14);
                    else if (d < 5.5) keepFactor = Math.Min(keepFactor, 0.14 + 0.86 * ((d - 3.0) / 2.5));
                }
                if (punchLeft && sy >= topY && sy <= botY)
                {
                    double d = Math.Abs(sx - (double)leftX);
                    if (d <= 3.0) keepFactor = Math.Min(keepFactor, 0.14);
                    else if (d < 5.5) keepFactor = Math.Min(keepFactor, 0.14 + 0.86 * ((d - 3.0) / 2.5));
                }
                if (punchRight && sy >= rightStartY && sy <= rightEndY)
                {
                    double d = Math.Abs(sx - (double)rightX);
                    if (d <= 3.0) keepFactor = Math.Min(keepFactor, 0.14);
                    else if (d < 5.5) keepFactor = Math.Min(keepFactor, 0.14 + 0.86 * ((d - 3.0) / 2.5));
                }

                if (keepFactor < 0.999)
                {
                    int newA = ClampByte(c.A * keepFactor);
                    bmp.SetPixel(x, y, newA == 0 ? Color.Transparent : Color.FromArgb(newA, c.R, c.G, c.B));
                }
            }
        }
    }

    private static void ApplyFeatheredEdges(Bitmap bmp, int fadeLeft, int fadeRight, int fadeTop, int fadeBottom)
    {
        int w = bmp.Width, h = bmp.Height;
        for (int y = 0; y < h; y++)
        {
            double fy = 1.0;
            if (fadeTop > 0 && y < fadeTop) fy = Math.Min(fy, (double)y / fadeTop);
            if (fadeBottom > 0 && y >= h - fadeBottom) fy = Math.Min(fy, (double)(h - 1 - y) / fadeBottom);
            for (int x = 0; x < w; x++)
            {
                double fx = 1.0;
                if (fadeLeft > 0 && x < fadeLeft) fx = Math.Min(fx, (double)x / fadeLeft);
                if (fadeRight > 0 && x >= w - fadeRight) fx = Math.Min(fx, (double)(w - 1 - x) / fadeRight);
                double f = fx * fy;
                if (f < 0.999)
                {
                    Color c = bmp.GetPixel(x, y);
                    if (c.A > 0)
                        bmp.SetPixel(x, y, Color.FromArgb(ClampByte(c.A * f), c.R, c.G, c.B));
                }
            }
        }
    }

    private static void DrawCheckerPanel(Graphics g, Bitmap img, Rectangle box, string label, bool drawSlice32)
    {
        using (var bgBrush = new SolidBrush(Color.FromArgb(255, 8, 22, 22)))
            g.FillRectangle(bgBrush, box);
        using (var checkBrush = new SolidBrush(Color.FromArgb(255, 14, 34, 34)))
        {
            for (int cy = box.Y; cy < box.Bottom; cy += 16)
                for (int cx = box.X; cx < box.Right; cx += 16)
                    if (((cx / 16) + (cy / 16)) % 2 == 0)
                        g.FillRectangle(checkBrush, cx, cy, Math.Min(16, box.Right - cx), Math.Min(16, box.Bottom - cy));
        }

        int pad = 24;
        int availW = box.Width - pad * 2;
        int availH = box.Height - pad * 2 - 20;
        double scale = Math.Min((double)availW / img.Width, (double)availH / img.Height);
        if (scale > 2.0) scale = 2.0;
        int dw = (int)Math.Round(img.Width * scale);
        int dh = (int)Math.Round(img.Height * scale);
        int dx = box.X + (box.Width - dw) / 2;
        int dy = box.Y + 26 + (box.Height - 26 - dh) / 2;

        g.DrawImage(img, dx, dy, dw, dh);

        if (drawSlice32)
        {
            int sPx = (int)Math.Round(32 * scale);
            using (var pen = new Pen(Color.FromArgb(215, 255, 80, 80), 1.5f))
            {
                pen.DashStyle = DashStyle.Dash;
                g.DrawLine(pen, dx + sPx, dy, dx + sPx, dy + dh);
                g.DrawLine(pen, dx + dw - sPx, dy, dx + dw - sPx, dy + dh);
                g.DrawLine(pen, dx, dy + sPx, dx + dw, dy + sPx);
                g.DrawLine(pen, dx, dy + dh - sPx, dx + dw, dy + dh - sPx);
            }
        }

        using (var borderPen = new Pen(Color.FromArgb(120, 52, 245, 197), 1))
            g.DrawRectangle(borderPen, box);
        using (var font = new Font("Consolas", 10.5f, FontStyle.Bold))
        using (var txtBrush = new SolidBrush(Color.FromArgb(255, 167, 243, 208)))
            g.DrawString(string.Format("{0} ({1}x{2})", label, img.Width, img.Height), font, txtBrush, box.X + 8, box.Y + 6);
    }

    public static void Run(string masterPath, string outDir, string qaSheetPath)
    {
        Directory.CreateDirectory(outDir);

        using (var src = LoadArgb(masterPath))
        {
            int topY, botY, leftX, rightX;
            DetectRails(src, out topY, out botY, out leftX, out rightX);
            Console.WriteLine(string.Format(
                "DETECTED RAILS: topY={0}, botY={1}, leftX={2}, rightX={3}",
                topY, botY, leftX, rightX));

            using (var cleanBmp = ExtractBlackMatteClean(src, botY, rightX))
            {
                using (var nineBmp = BuildClean9Slice(cleanBmp, topY, botY, leftX, rightX))
                {
                    nineBmp.Save(Path.Combine(outDir, "f3-9slice.png"), ImageFormat.Png);

                    // 1. f3-corner-tr.png: jade sword + leaves + gold lightning + TR silk head
                    var trRect = new Rectangle(630, 38, 360, 162);
                    using (var trRaw = CropBitmap(cleanBmp, trRect))
                    {
                        AttenuateRailCore(
                            trRaw, trRect, topY, botY, leftX, rightX,
                            true, false, false, true,
                            trRect.X, 665, 130, trRect.Bottom,
                            new Rectangle(636, 40, 295, 140));
                        ApplyFeatheredEdges(trRaw, 22, 0, 0, 20);
                        using (var trBmp = ResizeExact(trRaw, 420, 190))
                        {
                            trBmp.Save(Path.Combine(outDir, "f3-corner-tr.png"), ImageFormat.Png);

                            // 2. f3-top-wave.png: Phong Van silk wave + gold lightning along top edge
                            var twRect = new Rectangle(50, 40, 640, 96);
                            using (var twRaw = CropBitmap(cleanBmp, twRect))
                            {
                                AttenuateRailCore(
                                    twRaw, twRect, topY, botY, leftX, rightX,
                                    true, false, false, false,
                                    twRect.X, twRect.Right, 0, 0,
                                    Rectangle.Empty);
                                ApplyFeatheredEdges(twRaw, 14, 36, 0, 0);
                                using (var twBmp = ResizeExact(twRaw, 580, 90))
                                {
                                    twBmp.Save(Path.Combine(outDir, "f3-top-wave.png"), ImageFormat.Png);

                                    // 3. f3-edge-left.png: S-curve Phong Van silk + leaves + sparks along left edge
                                    var lRect = new Rectangle(24, 104, 116, 366);
                                    using (var lRaw = CropBitmap(cleanBmp, lRect))
                                    {
                                        AttenuateRailCore(
                                            lRaw, lRect, topY, botY, leftX, rightX,
                                            false, false, true, false,
                                            0, 0, 0, 0,
                                            Rectangle.Empty);
                                        ApplyFeatheredEdges(lRaw, 0, 0, 22, 22);
                                        using (var lBmp = ResizeExact(lRaw, 116, 380))
                                        {
                                            lBmp.Save(Path.Combine(outDir, "f3-edge-left.png"), ImageFormat.Png);

                                            // 4. f3-edge-right.png: Phong Van silk + leaves + gold lightning + BR embers
                                            var rRect = new Rectangle(876, 112, 132, 386);
                                            using (var rRaw = CropBitmap(cleanBmp, rRect))
                                            {
                                                AttenuateRailCore(
                                                    rRaw, rRect, topY, botY, leftX, rightX,
                                                    false, true, false, true,
                                                    0, 0, rRect.Y, botY + 4,
                                                    Rectangle.Empty);
                                                ApplyFeatheredEdges(rRaw, 18, 0, 22, 0);
                                                using (var rBmp = ResizeExact(rRaw, 132, 380))
                                                {
                                                    rBmp.Save(Path.Combine(outDir, "f3-edge-right.png"), ImageFormat.Png);

                                                    // 5. f3-bottom-wave.png: bottom Phong Van silk wave + gold lightning + embers
                                                    var bwRect = new Rectangle(52, 432, 844, 108);
                                                    using (var bwRaw = CropBitmap(cleanBmp, bwRect))
                                                    {
                                                        AttenuateRailCore(
                                                            bwRaw, bwRect, topY, botY, leftX, rightX,
                                                            false, true, false, false,
                                                            0, 0, 0, 0,
                                                            Rectangle.Empty);
                                                        ApplyFeatheredEdges(bwRaw, 18, 28, 0, 0);
                                                        using (var bwBmp = ResizeExact(bwRaw, 600, 86))
                                                        {
                                                            bwBmp.Save(Path.Combine(outDir, "f3-bottom-wave.png"), ImageFormat.Png);

                                                            Action<string, Bitmap> report = (name, b) =>
                                                            {
                                                                var fi = new FileInfo(Path.Combine(outDir, name));
                                                                int centerA = b.GetPixel(b.Width / 2, b.Height / 2).A;
                                                                Console.WriteLine(string.Format("{0}: {1}x{2}, {3:F1} KB, centerA={4}, corners=[{5},{6},{7},{8}]",
                                                                    name, b.Width, b.Height, fi.Length / 1024.0, centerA,
                                                                    b.GetPixel(0, 0).A, b.GetPixel(b.Width - 1, 0).A,
                                                                    b.GetPixel(0, b.Height - 1).A, b.GetPixel(b.Width - 1, b.Height - 1).A));
                                                            };
                                                            report("f3-9slice.png", nineBmp);
                                                            report("f3-corner-tr.png", trBmp);
                                                            report("f3-top-wave.png", twBmp);
                                                            report("f3-edge-left.png", lBmp);
                                                            report("f3-edge-right.png", rBmp);
                                                            report("f3-bottom-wave.png", bwBmp);

                                                            Directory.CreateDirectory(Path.GetDirectoryName(qaSheetPath));
                                                            using (var sheet = new Bitmap(1380, 780, PixelFormat.Format32bppArgb))
                                                            using (var sg = Graphics.FromImage(sheet))
                                                            {
                                                                sg.Clear(Color.FromArgb(255, 4, 12, 14));
                                                                sg.InterpolationMode = InterpolationMode.HighQualityBicubic;
                                                                DrawCheckerPanel(sg, nineBmp, new Rectangle(10, 10, 450, 370), "f3-9slice.png (red=32px)", true);
                                                                DrawCheckerPanel(sg, trBmp, new Rectangle(470, 10, 450, 370), "f3-corner-tr.png", false);
                                                                DrawCheckerPanel(sg, twBmp, new Rectangle(930, 10, 440, 370), "f3-top-wave.png", false);
                                                                DrawCheckerPanel(sg, lBmp, new Rectangle(10, 390, 320, 380), "f3-edge-left.png", false);
                                                                DrawCheckerPanel(sg, rBmp, new Rectangle(340, 390, 360, 380), "f3-edge-right.png", false);
                                                                DrawCheckerPanel(sg, bwBmp, new Rectangle(710, 390, 660, 380), "f3-bottom-wave.png", false);
                                                                sheet.Save(qaSheetPath, ImageFormat.Png);
                                                            }
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
"@

$master = "C:\Users\ACER\antigravity-custom-theme-mod\themes\assets\thanh-truc\frame3\frame3-master.png"
$outDir = "C:\Users\ACER\antigravity-custom-theme-mod\themes\assets\thanh-truc\frame3"
$qaSheet = "C:\Users\ACER\.gemini\antigravity\brain\b76843ac-85be-40c4-b28e-b65a72210679\scratch\f3_qa_sheet.png"

[Frame3Extractor]::Run($master, $outDir, $qaSheet)
Write-Host "DONE F3 -> $qaSheet"
