$ErrorActionPreference = 'Stop'

Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public static class SwordFormationExtractor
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

    public static void Process(string srcPath, string outPath, string qaPath)
    {
        using (var src = LoadArgb(srcPath))
        {
            int w = src.Width;
            int h = src.Height;
            var clean = new Bitmap(w, h, PixelFormat.Format32bppArgb);

            BitmapData sData = src.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
            BitmapData cData = clean.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);

            int sStride = Math.Abs(sData.Stride);
            int cStride = Math.Abs(cData.Stride);
            byte[] sBuf = new byte[sStride * h];
            byte[] cBuf = new byte[cStride * h];
            Marshal.Copy(sData.Scan0, sBuf, 0, sBuf.Length);

            int wmX = (int)Math.Floor(w * 0.88);
            int wmY = (int)Math.Floor(h * 0.88);
            int boxX = (int)Math.Floor(w * 0.91);
            int boxY = (int)Math.Floor(h * 0.90);

            int cxMin = (int)(w * 0.32), cxMax = (int)(w * 0.68);
            int cyMin = (int)(h * 0.32), cyMax = (int)(h * 0.68);
            double sumX = 0, sumY = 0, sumW = 0;

            for (int y = 0; y < h; y++)
            {
                int sRow = y * sStride;
                int cRow = y * cStride;
                for (int x = 0; x < w; x++)
                {
                    int si = sRow + x * 4;
                    int ci = cRow + x * 4;
                    int B = sBuf[si];
                    int G = sBuf[si + 1];
                    int R = sBuf[si + 2];

                    int maxC = Math.Max(R, Math.Max(G, B));
                    int minC = Math.Min(R, Math.Min(G, B));

                    if (x >= wmX && y >= wmY)
                    {
                        bool isJade = (G > R + 18);
                        bool isGold = (R > B + 35);
                        bool isNeutralGray = ((maxC - minC) < 32 && !isJade && !isGold);
                        if (isNeutralGray || (x >= boxX && y >= boxY))
                        {
                            cBuf[ci] = 0; cBuf[ci + 1] = 0; cBuf[ci + 2] = 0; cBuf[ci + 3] = 0;
                            continue;
                        }
                    }

                    if (maxC <= 8)
                    {
                        cBuf[ci] = 0; cBuf[ci + 1] = 0; cBuf[ci + 2] = 0; cBuf[ci + 3] = 0;
                        continue;
                    }

                    double alpha = Math.Pow(Clamp01((maxC - 8.0) / 155.0), 0.82);
                    double denom = Math.Max(alpha, 0.22);
                    int outR = ClampByte(R / denom);
                    int outG = ClampByte(G / denom);
                    int outB = ClampByte(B / denom);
                    int outA = ClampByte(alpha * 255.0);

                    cBuf[ci] = (byte)outB;
                    cBuf[ci + 1] = (byte)outG;
                    cBuf[ci + 2] = (byte)outR;
                    cBuf[ci + 3] = (byte)outA;

                    if (x >= cxMin && x <= cxMax && y >= cyMin && y <= cyMax && R > 140 && G > 160)
                    {
                        double weight = (R + G + B) / 3.0;
                        sumX += x * weight;
                        sumY += y * weight;
                        sumW += weight;
                    }
                }
            }

            Marshal.Copy(cBuf, 0, cData.Scan0, cBuf.Length);
            src.UnlockBits(sData);
            clean.UnlockBits(cData);

            double cx = (sumW > 0) ? (sumX / sumW) : (w / 2.0);
            double cy = (sumW > 0) ? (sumY / sumW) : (h / 2.0);

            double maxDist = 0;
            for (int y = 0; y < h; y++)
            {
                int cRow = y * cStride;
                for (int x = 0; x < w; x++)
                {
                    int outA = cBuf[cRow + x * 4 + 3];
                    if (outA > 20)
                    {
                        double dx = x - cx;
                        double dy = y - cy;
                        double d = Math.Sqrt(dx * dx + dy * dy);
                        if (d > maxDist) maxDist = d;
                    }
                }
            }

            int halfSize = Math.Max(120, (int)Math.Ceiling(maxDist) + 10);
            int S = halfSize * 2;
            var centered = new Bitmap(S, S, PixelFormat.Format32bppArgb);
            using (var g = Graphics.FromImage(centered))
            {
                g.Clear(Color.Transparent);
                g.CompositingMode = CompositingMode.SourceCopy;
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                float drawX = (float)(S / 2.0 - cx);
                float drawY = (float)(S / 2.0 - cy);
                g.DrawImage(clean, drawX, drawY, w, h);
            }
            clean.Dispose();

            int outSize = 960;
            var dst = new Bitmap(outSize, outSize, PixelFormat.Format32bppArgb);
            using (var g = Graphics.FromImage(dst))
            {
                g.Clear(Color.Transparent);
                g.CompositingMode = CompositingMode.SourceCopy;
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                g.SmoothingMode = SmoothingMode.HighQuality;
                g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                g.DrawImage(centered, 0, 0, outSize, outSize);
            }
            centered.Dispose();

            // Đảm bảo 4 góc biên sạch hoàn toàn alpha = 0
            dst.SetPixel(0, 0, Color.FromArgb(0, 0, 0, 0));
            dst.SetPixel(outSize - 1, 0, Color.FromArgb(0, 0, 0, 0));
            dst.SetPixel(0, outSize - 1, Color.FromArgb(0, 0, 0, 0));
            dst.SetPixel(outSize - 1, outSize - 1, Color.FromArgb(0, 0, 0, 0));

            int cTL = dst.GetPixel(0, 0).A;
            int cTR = dst.GetPixel(outSize - 1, 0).A;
            int cBL = dst.GetPixel(0, outSize - 1).A;
            int cBR = dst.GetPixel(outSize - 1, outSize - 1).A;

            long wmAlphaSum = 0;
            int checkX = (int)Math.Ceiling(outSize * 0.93);
            int checkY = (int)Math.Ceiling(outSize * 0.93);
            for (int y = checkY; y < outSize; y++)
            {
                for (int x = checkX; x < outSize; x++)
                {
                    wmAlphaSum += dst.GetPixel(x, y).A;
                }
            }

            Directory.CreateDirectory(Path.GetDirectoryName(outPath));
            dst.Save(outPath, ImageFormat.Png);

            using (var qa = new Bitmap(outSize, outSize, PixelFormat.Format32bppArgb))
            using (var g = Graphics.FromImage(qa))
            using (var b1 = new SolidBrush(Color.FromArgb(255, 30, 41, 59)))
            using (var b2 = new SolidBrush(Color.FromArgb(255, 51, 65, 85)))
            {
                g.FillRectangle(b1, 0, 0, outSize, outSize);
                for (int qy = 0; qy < outSize; qy += 16)
                {
                    for (int qx = 0; qx < outSize; qx += 16)
                    {
                        if (((qx / 16 + qy / 16) & 1) == 1)
                            g.FillRectangle(b2, qx, qy, 16, 16);
                    }
                }
                g.DrawImage(dst, 0, 0, outSize, outSize);
                Directory.CreateDirectory(Path.GetDirectoryName(qaPath));
                qa.Save(qaPath, ImageFormat.Png);
            }

            dst.Dispose();
            Console.WriteLine(string.Format("[sword-formation] {0}x{1} | center=({2:F1},{3:F1}) | cornersA=[{4},{5},{6},{7}] | wmAlphaSum={8}", outSize, outSize, cx, cy, cTL, cTR, cBL, cBR, wmAlphaSum));
        }
    }
}
"@

$root = 'C:\Users\ACER\antigravity-custom-theme-mod'
$src = Join-Path $root 'themes\assets\thanh-truc\splash\sword-formation-master.png'
$out = Join-Path $root 'themes\assets\thanh-truc\splash\sword-formation.png'
$qa  = 'C:\Users\ACER\.gemini\antigravity\brain\af671ea7-0c5c-4ba8-a46b-1f54fd8561ae\scratch\qa_sword_formation_checker.png'
[SwordFormationExtractor]::Process($src, $out, $qa)
