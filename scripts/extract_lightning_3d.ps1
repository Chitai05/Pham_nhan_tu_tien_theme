$ErrorActionPreference = 'Stop'

Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public static class Lightning3dExtractor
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
            var dst = new Bitmap(w, h, PixelFormat.Format32bppArgb);

            BitmapData sData = src.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
            BitmapData dData = dst.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);

            int sStride = Math.Abs(sData.Stride);
            int dStride = Math.Abs(dData.Stride);
            byte[] sBuf = new byte[sStride * h];
            byte[] dBuf = new byte[dStride * h];
            Marshal.Copy(sData.Scan0, sBuf, 0, sBuf.Length);

            int wmX = (int)Math.Floor(w * 0.88);
            int wmY = (int)Math.Floor(h * 0.84);
            int boxX = (int)Math.Floor(w * 0.91);
            int boxY = (int)Math.Floor(h * 0.85);

            for (int y = 0; y < h; y++)
            {
                int sRow = y * sStride;
                int dRow = y * dStride;
                for (int x = 0; x < w; x++)
                {
                    int si = sRow + x * 4;
                    int di = dRow + x * 4;
                    int B = sBuf[si];
                    int G = sBuf[si + 1];
                    int R = sBuf[si + 2];

                    int maxC = Math.Max(R, Math.Max(G, B));
                    int minC = Math.Min(R, Math.Min(G, B));

                    if (x >= wmX && y >= wmY)
                    {
                        bool isGold = (R > B + 35);
                        bool isJade = (G > R + 18);
                        bool isNeutralGray = ((maxC - minC) < 32 && !isGold && !isJade);
                        if (isNeutralGray || (x >= boxX && y >= boxY))
                        {
                            dBuf[di] = 0; dBuf[di + 1] = 0; dBuf[di + 2] = 0; dBuf[di + 3] = 0;
                            continue;
                        }
                    }

                    if (maxC <= 8)
                    {
                        dBuf[di] = 0; dBuf[di + 1] = 0; dBuf[di + 2] = 0; dBuf[di + 3] = 0;
                        continue;
                    }

                    double alpha = Math.Pow(Clamp01((maxC - 8.0) / 155.0), 0.82);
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

            int cTL = dst.GetPixel(0, 0).A;
            int cTR = dst.GetPixel(w - 1, 0).A;
            int cBL = dst.GetPixel(0, h - 1).A;
            int cBR = dst.GetPixel(w - 1, h - 1).A;

            long wmAlphaSum = 0;
            int checkX = (int)Math.Ceiling(w * 0.92);
            int checkY = (int)Math.Ceiling(h * 0.86);
            for (int y = checkY; y < h; y++)
            {
                for (int x = checkX; x < w; x++)
                {
                    wmAlphaSum += dst.GetPixel(x, y).A;
                }
            }

            Directory.CreateDirectory(Path.GetDirectoryName(outPath));
            dst.Save(outPath, ImageFormat.Png);

            using (var qa = new Bitmap(w, h, PixelFormat.Format32bppArgb))
            using (var g = Graphics.FromImage(qa))
            using (var b1 = new SolidBrush(Color.FromArgb(255, 30, 41, 59)))
            using (var b2 = new SolidBrush(Color.FromArgb(255, 51, 65, 85)))
            {
                g.FillRectangle(b1, 0, 0, w, h);
                for (int cy = 0; cy < h; cy += 16)
                {
                    for (int cx = 0; cx < w; cx += 16)
                    {
                        if (((cx / 16 + cy / 16) & 1) == 1)
                            g.FillRectangle(b2, cx, cy, 16, 16);
                    }
                }
                g.DrawImage(dst, 0, 0, w, h);
                Directory.CreateDirectory(Path.GetDirectoryName(qaPath));
                qa.Save(qaPath, ImageFormat.Png);
            }

            dst.Dispose();
            Console.WriteLine(string.Format("[lightning-3d] {0}x{1} | cornersA=[{2},{3},{4},{5}] | wmAlphaSum={6}", w, h, cTL, cTR, cBL, cBR, wmAlphaSum));
        }
    }
}
"@

$root = 'C:\Users\ACER\antigravity-custom-theme-mod'
$src = Join-Path $root 'themes\assets\thanh-truc\splash\lightning-3d-master.png'
$out = Join-Path $root 'themes\assets\thanh-truc\splash\lightning-3d.png'
$qa  = 'C:\Users\ACER\.gemini\antigravity\brain\af671ea7-0c5c-4ba8-a46b-1f54fd8561ae\scratch\qa_lightning_3d_checker.png'
[Lightning3dExtractor]::Process($src, $out, $qa)
